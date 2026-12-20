"""Unit tests for InfoNCELoss, MatryoshkaLoss, and end-to-end ModernBERT backprop."""

from __future__ import annotations

import torch
import torch.nn.functional as F
from transformers import ModernBertConfig, ModernBertModel

from embedlab.losses import InfoNCELoss, MatryoshkaLoss
from embedlab.model import ModernBERTEmbedder
from embedlab.model.normalize import slice_and_normalize


def _tiny_modernbert_config() -> ModernBertConfig:
    return ModernBertConfig(
        vocab_size=256,
        hidden_size=64,
        num_hidden_layers=2,
        num_attention_heads=4,
        intermediate_size=128,
        pad_token_id=0,
        bos_token_id=1,
        eos_token_id=2,
        cls_token_id=1,
        sep_token_id=2,
    )


def test_infonce_perfect_alignment_vs_misaligned() -> None:
    loss_fn = InfoNCELoss(temperature=0.05)

    eye = torch.eye(4, dtype=torch.float32)
    aligned_loss, aligned_stats = loss_fn.compute_with_stats(eye, eye)
    assert aligned_stats["in_batch_accuracy"] == 1.0
    assert aligned_stats["mean_pos_sim"] > 0.99
    assert aligned_loss.item() < 1e-4

    # Shift positives so every query matches the wrong row.
    shifted = torch.roll(eye, shifts=1, dims=0)
    wrong_loss, wrong_stats = loss_fn.compute_with_stats(eye, shifted)
    assert wrong_stats["in_batch_accuracy"] == 0.0
    assert wrong_loss.item() > 10.0


def test_infonce_hard_negatives_2d_and_3d() -> None:
    loss_fn = InfoNCELoss(temperature=0.1)
    q = F.normalize(torch.tensor([[1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0]]), dim=-1)
    p = F.normalize(torch.tensor([[0.9, 0.1, 0.0, 0.0], [0.1, 0.9, 0.0, 0.0]]), dim=-1)

    easy_neg = F.normalize(torch.tensor([[0.0, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 1.0]]), dim=-1)
    hard_neg = F.normalize(torch.tensor([[0.85, 0.0, 0.5, 0.0], [0.0, 0.85, 0.0, 0.5]]), dim=-1)

    loss_easy = loss_fn(q, p, hard_negative_embeddings=easy_neg)
    loss_hard = loss_fn(q, p, hard_negative_embeddings=hard_neg)
    assert loss_hard.item() > loss_easy.item()

    # 3D hard negatives: (B=2, K=2, D=4)
    neg_3d = torch.stack([easy_neg, hard_neg], dim=1)
    loss_3d, stats_3d = loss_fn.compute_with_stats(q, p, hard_negative_embeddings=neg_3d)
    assert torch.isfinite(loss_3d)
    assert "in_batch_accuracy" in stats_3d


def test_infonce_gradients_flow_cleanly() -> None:
    torch.manual_seed(7)
    loss_fn = InfoNCELoss(temperature=0.05)
    q = torch.randn(4, 16, requires_grad=True)
    p = torch.randn(4, 16, requires_grad=True)
    n = torch.randn(4, 16, requires_grad=True)

    loss = loss_fn(q, p, hard_negative_embeddings=n)
    loss.backward()

    for tensor in (q, p, n):
        assert tensor.grad is not None
        assert torch.isfinite(tensor.grad).all()
        assert torch.linalg.vector_norm(tensor.grad).item() > 0.0


def test_matryoshka_loss_matches_manual_and_concentrates_early_dim_gradients() -> None:
    torch.manual_seed(11)
    dims = [64, 32, 16]
    base_loss = InfoNCELoss(temperature=0.05)
    mrl = MatryoshkaLoss(base_loss=base_loss, matryoshka_dims=dims)

    q = torch.randn(6, 64, requires_grad=True)
    p = torch.randn(6, 64, requires_grad=True)
    n = torch.randn(6, 64, requires_grad=True)

    total_loss, breakdown, stats = mrl.forward_with_breakdown(q, p, n)

    manual_losses = []
    for d in dims:
        q_d = slice_and_normalize(q.detach(), dim=d)
        p_d = slice_and_normalize(p.detach(), dim=d)
        n_d = slice_and_normalize(n.detach(), dim=d)
        manual_losses.append(base_loss(q_d, p_d, n_d, normalize_inputs=False).item())
        assert abs(breakdown[f"loss_dim_{d}"] - manual_losses[-1]) < 1e-5

    assert abs(total_loss.item() - sum(manual_losses) / len(dims)) < 1e-5
    assert "in_batch_accuracy" in stats

    total_loss.backward()
    # Early dimensions [:16] participate in all 3 nested losses, while [48:64] only in dim=64.
    grad_early = torch.linalg.vector_norm(q.grad[:, :16]).item()
    grad_late = torch.linalg.vector_norm(q.grad[:, 48:64]).item()
    assert grad_early > grad_late


def test_end_to_end_tiny_embedder_backprop_updates_weights() -> None:
    torch.manual_seed(42)
    backbone = ModernBertModel(_tiny_modernbert_config())
    embedder = ModernBERTEmbedder.from_backbone(
        backbone=backbone,
        backbone_name="tiny-modernbert",
        matryoshka_dims=[64, 32, 16],
    )
    embedder.train()

    optimizer = torch.optim.AdamW(embedder.parameters(), lr=1e-3)
    loss_fn = MatryoshkaLoss(InfoNCELoss(temperature=0.05), matryoshka_dims=[64, 32, 16])

    q_ids = torch.tensor(
        [[1, 10, 11, 2, 0], [1, 20, 21, 22, 2], [1, 30, 31, 2, 0], [1, 40, 41, 42, 2]]
    )
    q_mask = torch.tensor(
        [[1, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1]]
    )
    p_ids = torch.tensor(
        [[1, 12, 13, 2, 0], [1, 23, 24, 2, 0], [1, 32, 33, 34, 2], [1, 43, 44, 2, 0]]
    )
    p_mask = torch.tensor(
        [[1, 1, 1, 1, 0], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0]]
    )
    n_ids = torch.tensor(
        [[1, 50, 51, 2, 0], [1, 60, 61, 2, 0], [1, 70, 71, 2, 0], [1, 80, 81, 2, 0]]
    )
    n_mask = torch.ones_like(n_ids)

    initial_weight = embedder.backbone.embeddings.tok_embeddings.weight.detach().clone()
    losses: list[float] = []

    for _ in range(5):
        optimizer.zero_grad()
        q_emb = embedder(q_ids, q_mask)
        p_emb = embedder(p_ids, p_mask)
        n_emb = embedder(n_ids, n_mask)
        loss = loss_fn(q_emb, p_emb, n_emb)
        loss.backward()
        optimizer.step()
        losses.append(float(loss.item()))

    updated_weight = embedder.backbone.embeddings.tok_embeddings.weight.detach()
    assert not torch.allclose(initial_weight, updated_weight)
    assert losses[-1] < losses[0]
