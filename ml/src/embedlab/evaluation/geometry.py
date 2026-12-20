"""Hypersphere geometry metrics: Anisotropy, Alignment, and Uniformity."""

from __future__ import annotations

import torch
import torch.nn.functional as F


def compute_anisotropy(
    embeddings: torch.Tensor,
    max_pairs: int = 2000,
    seed: int = 42,
) -> dict[str, float]:
    """Measure average cosine similarity between random distinct embeddings (lower is healthier)."""
    if embeddings.ndim != 2 or embeddings.shape[0] < 2:
        raise ValueError("compute_anisotropy requires at least 2 2D embeddings.")

    normed = F.normalize(embeddings.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12)
    n = normed.shape[0]

    gen = torch.Generator(device="cpu")
    gen.manual_seed(seed)
    idx_a = torch.randint(0, n, (max_pairs,), generator=gen)
    idx_b = torch.randint(0, n, (max_pairs,), generator=gen)
    valid = idx_a != idx_b
    if not valid.any():
        idx_a = torch.arange(n - 1)
        idx_b = torch.arange(1, n)
    else:
        idx_a = idx_a[valid]
        idx_b = idx_b[valid]

    sims = (normed[idx_a] * normed[idx_b]).sum(dim=-1)
    return {
        "mean_random_cos_sim": round(float(sims.mean().item()), 6),
        "std_random_cos_sim": round(float(sims.std(unbiased=False).item()), 6),
        "num_pairs": int(sims.numel()),
    }


def compute_alignment_and_uniformity(
    pos_a: torch.Tensor,
    pos_b: torch.Tensor,
    all_embeddings: torch.Tensor,
    t: float = 2.0,
    max_uniform_samples: int = 1000,
    seed: int = 42,
) -> dict[str, float]:
    """Compute Wang & Isola (2020) Alignment (lower=closer positives) and Uniformity (lower=more uniform)."""
    a = F.normalize(pos_a.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12)
    b = F.normalize(pos_b.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12)
    all_norm = F.normalize(
        all_embeddings.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12
    )

    alignment = float((a - b).norm(p=2, dim=-1).pow(2).mean().item())

    if all_norm.shape[0] < 2:
        uniformity = 0.0
    else:
        if all_norm.shape[0] > max_uniform_samples:
            gen = torch.Generator(device="cpu")
            gen.manual_seed(seed)
            perm = torch.randperm(all_norm.shape[0], generator=gen)[:max_uniform_samples]
            all_norm = all_norm[perm]
        sq_dists = torch.pdist(all_norm, p=2).pow(2)
        uniformity = float(sq_dists.mul(-t).exp().mean().log().item())

    return {
        "alignment": round(alignment, 6),
        "uniformity": round(uniformity, 6),
    }
