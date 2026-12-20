"""Attention-masked mean pooling over contextual token representations."""

from __future__ import annotations

import torch
import torch.nn as nn


class AttentionMaskedMeanPooling(nn.Module):
    """Pools token embeddings (B, T, D) into sentence embeddings (B, D) ignoring padding."""

    def forward(
        self,
        token_embeddings: torch.Tensor,
        attention_mask: torch.Tensor,
    ) -> torch.Tensor:
        if token_embeddings.ndim != 3:
            raise ValueError(
                f"Expected token_embeddings of shape (B, T, D), got {tuple(token_embeddings.shape)}"
            )
        if attention_mask.shape != token_embeddings.shape[:2]:
            raise ValueError(
                f"Expected attention_mask shape {tuple(token_embeddings.shape[:2])}, "
                f"got {tuple(attention_mask.shape)}"
            )

        orig_dtype = token_embeddings.dtype
        # Accumulate in float32 so half-precision (bf16/fp16) sums stay accurate.
        mask = attention_mask.unsqueeze(-1).to(dtype=torch.float32)
        masked_embeddings = token_embeddings.to(dtype=torch.float32) * mask
        sum_embeddings = masked_embeddings.sum(dim=1)
        token_counts = mask.sum(dim=1).clamp(min=1e-9)
        pooled = sum_embeddings / token_counts
        return pooled.to(dtype=orig_dtype)
