"""Hand-coded InfoNCE contrastive loss supporting in-batch and hard negatives."""

from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F


class InfoNCELoss(nn.Module):
    """Computes temperature-scaled InfoNCE contrastive cross-entropy loss."""

    def __init__(self, temperature: float = 0.05, symmetric: bool = False) -> None:
        super().__init__()
        if temperature <= 0.0:
            raise ValueError(f"temperature must be positive, got {temperature}.")
        self.temperature = float(temperature)
        self.symmetric = symmetric

    def compute_with_stats(
        self,
        query_embeddings: torch.Tensor,
        positive_embeddings: torch.Tensor,
        hard_negative_embeddings: torch.Tensor | None = None,
        normalize_inputs: bool = True,
    ) -> tuple[torch.Tensor, dict[str, float]]:
        """Compute InfoNCE loss along with detached alignment/accuracy diagnostics."""
        if query_embeddings.ndim != 2:
            raise ValueError(
                f"Expected 2D query_embeddings (B, D), got {tuple(query_embeddings.shape)}"
            )
        if positive_embeddings.shape != query_embeddings.shape:
            raise ValueError(
                f"Shape mismatch: query_embeddings={tuple(query_embeddings.shape)}, "
                f"positive_embeddings={tuple(positive_embeddings.shape)}"
            )

        batch_size, dim = query_embeddings.shape
        q = query_embeddings.to(dtype=torch.float32)
        p = positive_embeddings.to(dtype=torch.float32)
        if normalize_inputs:
            q = F.normalize(q, p=2, dim=-1, eps=1e-12)
            p = F.normalize(p, p=2, dim=-1, eps=1e-12)

        # Pairwise cosine similarities across the batch: (B, B)
        sim_qp = q @ p.T

        if hard_negative_embeddings is not None:
            if hard_negative_embeddings.ndim == 2:
                if hard_negative_embeddings.shape != (batch_size, dim):
                    raise ValueError(
                        f"Expected 2D hard_negative_embeddings {(batch_size, dim)}, "
                        f"got {tuple(hard_negative_embeddings.shape)}"
                    )
                n_flat = hard_negative_embeddings.to(dtype=torch.float32)
            elif hard_negative_embeddings.ndim == 3:
                if (
                    hard_negative_embeddings.shape[0] != batch_size
                    or hard_negative_embeddings.shape[2] != dim
                ):
                    raise ValueError(
                        f"Expected 3D hard_negative_embeddings ({batch_size}, K, {dim}), "
                        f"got {tuple(hard_negative_embeddings.shape)}"
                    )
                n_flat = hard_negative_embeddings.reshape(-1, dim).to(dtype=torch.float32)
            else:
                raise ValueError(
                    f"hard_negative_embeddings must be 2D or 3D, got {hard_negative_embeddings.ndim}D"
                )

            if normalize_inputs:
                n_flat = F.normalize(n_flat, p=2, dim=-1, eps=1e-12)
            sim_qn = q @ n_flat.T
            sim_all = torch.cat([sim_qp, sim_qn], dim=1)
        else:
            sim_all = sim_qp

        logits = sim_all / self.temperature
        targets = torch.arange(batch_size, device=logits.device, dtype=torch.long)
        loss = F.cross_entropy(logits, targets)

        if self.symmetric and hard_negative_embeddings is None:
            loss = 0.5 * (loss + F.cross_entropy(sim_qp.T / self.temperature, targets))

        with torch.no_grad():
            preds = logits.argmax(dim=-1)
            in_batch_acc = float((preds == targets).to(dtype=torch.float32).mean().item())
            pos_sims = torch.diagonal(sim_qp)
            mean_pos_sim = float(pos_sims.mean().item())

            pos_mask = torch.zeros_like(sim_all, dtype=torch.bool)
            pos_mask[targets, targets] = True
            neg_sims = sim_all[~pos_mask]
            mean_neg_sim = float(neg_sims.mean().item()) if neg_sims.numel() > 0 else 0.0

        stats = {
            "in_batch_accuracy": in_batch_acc,
            "mean_pos_sim": mean_pos_sim,
            "mean_neg_sim": mean_neg_sim,
        }
        return loss, stats

    def forward(
        self,
        query_embeddings: torch.Tensor,
        positive_embeddings: torch.Tensor,
        hard_negative_embeddings: torch.Tensor | None = None,
        normalize_inputs: bool = True,
    ) -> torch.Tensor:
        loss, _ = self.compute_with_stats(
            query_embeddings=query_embeddings,
            positive_embeddings=positive_embeddings,
            hard_negative_embeddings=hard_negative_embeddings,
            normalize_inputs=normalize_inputs,
        )
        return loss
