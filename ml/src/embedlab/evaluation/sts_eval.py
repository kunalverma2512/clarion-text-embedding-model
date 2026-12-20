"""STS-Benchmark Spearman and Pearson correlation evaluation."""

from __future__ import annotations

from typing import Any, Sequence

from scipy.stats import pearsonr, spearmanr
import torch
import torch.nn.functional as F


def compute_sts_metrics(
    emb_a: torch.Tensor,
    emb_b: torch.Tensor,
    gold_scores: Sequence[float],
) -> dict[str, float]:
    """Compute Spearman and Pearson correlation between cosine similarities and human STS scores."""
    if emb_a.shape != emb_b.shape:
        raise ValueError(f"Shape mismatch: emb_a={tuple(emb_a.shape)}, emb_b={tuple(emb_b.shape)}")
    if emb_a.shape[0] != len(gold_scores):
        raise ValueError("Length of embeddings must match gold_scores.")

    a = F.normalize(emb_a.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12)
    b = F.normalize(emb_b.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12)
    cos_sims = (a * b).sum(dim=-1).numpy()
    gold = list(gold_scores)

    sp = float(spearmanr(cos_sims, gold).statistic)
    pe = float(pearsonr(cos_sims, gold).statistic)
    return {
        "spearman": round(0.0 if sp != sp else sp, 6),
        "pearson": round(0.0 if pe != pe else pe, 6),
        "mean_cos_sim": round(float(cos_sims.mean()), 6),
        "num_pairs": len(gold),
    }


def evaluate_sts(
    embedder: Any,
    tokenizer: Any,
    sts_records: Sequence[dict[str, Any]],
    mode: str = "query",
    batch_size: int = 32,
    max_length: int = 256,
    truncate_dim: int | None = None,
    device: torch.device | None = None,
) -> dict[str, float]:
    """Encode STS pairs and compute Spearman/Pearson correlation."""
    s1 = [r["sentence1"] for r in sts_records]
    s2 = [r["sentence2"] for r in sts_records]
    gold = [float(r["score"]) for r in sts_records]

    emb_a = embedder.encode(
        s1,
        tokenizer=tokenizer,
        mode=mode,
        batch_size=batch_size,
        max_length=max_length,
        truncate_dim=truncate_dim,
        device=device,
    )
    emb_b = embedder.encode(
        s2,
        tokenizer=tokenizer,
        mode=mode,
        batch_size=batch_size,
        max_length=max_length,
        truncate_dim=truncate_dim,
        device=device,
    )
    return compute_sts_metrics(emb_a, emb_b, gold)
