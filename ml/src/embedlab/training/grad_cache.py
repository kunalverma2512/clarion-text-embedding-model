"""Two-pass GradCache implementation for large contrastive batch sizes under limited VRAM."""

from __future__ import annotations

import contextlib
from typing import Any, Callable

import torch
import torch.nn as nn

from embedlab.losses import MatryoshkaLoss


def _capture_rng_state(device: torch.device) -> tuple[torch.Tensor, torch.Tensor | None]:
    cpu_state = torch.get_rng_state()
    cuda_state = torch.cuda.get_rng_state(device) if device.type == "cuda" else None
    return cpu_state, cuda_state


def _restore_rng_state(
    state: tuple[torch.Tensor, torch.Tensor | None],
    device: torch.device,
) -> None:
    cpu_state, cuda_state = state
    torch.set_rng_state(cpu_state)
    if device.type == "cuda" and cuda_state is not None:
        torch.cuda.set_rng_state(cuda_state, device=device)


def grad_cache_step(
    model: nn.Module,
    batch: dict[str, torch.Tensor],
    loss_fn: MatryoshkaLoss,
    chunk_size: int,
    device: torch.device,
    autocast_ctx_factory: Callable[[], contextlib.AbstractContextManager[Any]],
    scaler: torch.amp.GradScaler | None = None,
) -> tuple[float, dict[str, float], dict[str, float]]:
    """Execute exact two-pass GradCache forward/backward over a large contrastive batch."""
    if chunk_size < 1:
        raise ValueError(f"chunk_size must be >= 1, got {chunk_size}")

    roles = [
        ("query", "query_input_ids", "query_attention_mask"),
        ("pos", "pos_input_ids", "pos_attention_mask"),
        ("neg", "neg_input_ids", "neg_attention_mask"),
    ]

    # Pass 1: No-grad forward per chunk while saving RNG state for exact dropout replay.
    chunk_inputs: dict[str, list[tuple[torch.Tensor, torch.Tensor]]] = {}
    chunk_rng_states: dict[str, list[tuple[torch.Tensor, torch.Tensor | None]]] = {}
    full_embeddings: dict[str, torch.Tensor] = {}

    for role, ids_key, mask_key in roles:
        ids_chunks = batch[ids_key].split(chunk_size, dim=0)
        mask_chunks = batch[mask_key].split(chunk_size, dim=0)
        role_pairs: list[tuple[torch.Tensor, torch.Tensor]] = []
        role_rngs: list[tuple[torch.Tensor, torch.Tensor | None]] = []
        role_embs: list[torch.Tensor] = []

        for ids_c, mask_c in zip(ids_chunks, mask_chunks):
            ids_dev = ids_c.to(device, non_blocking=True)
            mask_dev = mask_c.to(device, non_blocking=True)
            role_pairs.append((ids_dev, mask_dev))
            role_rngs.append(_capture_rng_state(device))

            with torch.no_grad():
                with autocast_ctx_factory():
                    emb_c = model(ids_dev, mask_dev, normalize_output=False)
            role_embs.append(emb_c)

        chunk_inputs[role] = role_pairs
        chunk_rng_states[role] = role_rngs
        full_embeddings[role] = torch.cat(role_embs, dim=0)

    # Compute full-batch Matryoshka InfoNCE loss on detached leaf embeddings.
    q_leaf = full_embeddings["query"].detach().to(dtype=torch.float32).requires_grad_(True)
    p_leaf = full_embeddings["pos"].detach().to(dtype=torch.float32).requires_grad_(True)
    n_leaf = full_embeddings["neg"].detach().to(dtype=torch.float32).requires_grad_(True)

    loss, per_dim_losses, stats = loss_fn.forward_with_breakdown(q_leaf, p_leaf, n_leaf)

    if scaler is not None and scaler.is_enabled():
        scaler.scale(loss).backward()
    else:
        loss.backward()

    role_grads = {
        "query": q_leaf.grad.split(chunk_size, dim=0),
        "pos": p_leaf.grad.split(chunk_size, dim=0),
        "neg": n_leaf.grad.split(chunk_size, dim=0),
    }

    # Pass 2: Re-forward each chunk with grad enabled and backpropagate cached embedding gradients.
    for role, _, _ in roles:
        for (ids_dev, mask_dev), rng_state, grad_c in zip(
            chunk_inputs[role], chunk_rng_states[role], role_grads[role]
        ):
            _restore_rng_state(rng_state, device)
            with autocast_ctx_factory():
                emb_c = model(ids_dev, mask_dev, normalize_output=False)
            emb_c.backward(grad_c.to(dtype=emb_c.dtype))

    return float(loss.detach().item()), per_dim_losses, stats
