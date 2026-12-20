"""L2 hypersphere normalization and Matryoshka dimension slicing."""

from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F


class L2Normalization(nn.Module):
    """Projects embeddings onto the unit L2 hypersphere along the last dimension."""

    def __init__(self, eps: float = 1e-12) -> None:
        super().__init__()
        self.eps = eps

    def forward(self, embeddings: torch.Tensor) -> torch.Tensor:
        orig_dtype = embeddings.dtype
        normalized = F.normalize(embeddings.to(dtype=torch.float32), p=2, dim=-1, eps=self.eps)
        return normalized.to(dtype=orig_dtype)


def slice_and_normalize(
    embeddings: torch.Tensor,
    dim: int | None = None,
    eps: float = 1e-12,
) -> torch.Tensor:
    """Optionally slice to the first `dim` features, then L2-normalize in float32."""
    if dim is not None:
        max_dim = embeddings.shape[-1]
        if dim < 1 or dim > max_dim:
            raise ValueError(
                f"Requested Matryoshka dim={dim} is outside valid range [1, {max_dim}]."
            )
        embeddings = embeddings[..., :dim]

    orig_dtype = embeddings.dtype
    normalized = F.normalize(embeddings.to(dtype=torch.float32), p=2, dim=-1, eps=eps)
    return normalized.to(dtype=orig_dtype)
