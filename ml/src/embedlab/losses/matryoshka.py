"""Matryoshka Representation Learning (MRL) multi-dimension contrastive loss wrapper."""

from __future__ import annotations

from typing import Sequence

import torch
import torch.nn as nn

from embedlab.losses.infonce import InfoNCELoss
from embedlab.model.normalize import slice_and_normalize


class MatryoshkaLoss(nn.Module):
    """Computes InfoNCE loss simultaneously across nested prefix dimensions."""

    def __init__(
        self,
        base_loss: InfoNCELoss,
        matryoshka_dims: Sequence[int] = (768, 512, 256, 128, 64),
        weights: Sequence[float] | None = None,
    ) -> None:
        super().__init__()
        dims = [int(d) for d in matryoshka_dims]
        if not dims:
            raise ValueError("matryoshka_dims must be non-empty.")
        if any(d < 1 for d in dims):
            raise ValueError(f"All matryoshka_dims must be >= 1, got {dims}.")

        if weights is None:
            resolved_weights = [1.0] * len(dims)
        else:
            resolved_weights = [float(w) for w in weights]
            if len(resolved_weights) != len(dims):
                raise ValueError(
                    f"Length mismatch: len(weights)={len(resolved_weights)} != len(dims)={len(dims)}."
                )
            if sum(resolved_weights) <= 0.0:
                raise ValueError("Sum of Matryoshka weights must be positive.")

        self.base_loss = base_loss
        self.matryoshka_dims = dims
        self.weights = resolved_weights

    def forward_with_breakdown(
        self,
        query_embeddings: torch.Tensor,
        positive_embeddings: torch.Tensor,
        hard_negative_embeddings: torch.Tensor | None = None,
    ) -> tuple[torch.Tensor, dict[str, float], dict[str, float]]:
        """Return total loss, per-dimension losses, and primary (largest-dim) stats."""
        max_requested = max(self.matryoshka_dims)
        embed_dim = query_embeddings.shape[-1]
        if max_requested > embed_dim:
            raise ValueError(
                f"Largest Matryoshka dim ({max_requested}) exceeds embedding dim ({embed_dim})."
            )

        total_weighted_loss = torch.zeros((), device=query_embeddings.device, dtype=torch.float32)
        per_dim_losses: dict[str, float] = {}
        primary_stats: dict[str, float] = {}
        largest_dim = max_requested

        for dim, weight in zip(self.matryoshka_dims, self.weights):
            q_d = slice_and_normalize(query_embeddings, dim=dim)
            p_d = slice_and_normalize(positive_embeddings, dim=dim)
            n_d = (
                slice_and_normalize(hard_negative_embeddings, dim=dim)
                if hard_negative_embeddings is not None
                else None
            )
            loss_d, stats_d = self.base_loss.compute_with_stats(
                query_embeddings=q_d,
                positive_embeddings=p_d,
                hard_negative_embeddings=n_d,
                normalize_inputs=False,
            )
            total_weighted_loss = total_weighted_loss + weight * loss_d
            per_dim_losses[f"loss_dim_{dim}"] = float(loss_d.detach().item())
            if dim == largest_dim:
                primary_stats = stats_d

        total_loss = total_weighted_loss / sum(self.weights)
        return total_loss, per_dim_losses, primary_stats

    def forward(
        self,
        query_embeddings: torch.Tensor,
        positive_embeddings: torch.Tensor,
        hard_negative_embeddings: torch.Tensor | None = None,
    ) -> torch.Tensor:
        total_loss, _, _ = self.forward_with_breakdown(
            query_embeddings=query_embeddings,
            positive_embeddings=positive_embeddings,
            hard_negative_embeddings=hard_negative_embeddings,
        )
        return total_loss
