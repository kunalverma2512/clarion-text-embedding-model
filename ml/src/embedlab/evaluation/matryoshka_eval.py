"""Single-pass Matryoshka evaluation across nested embedding dimensions."""

from __future__ import annotations

from typing import Any, Sequence

import torch

from embedlab.evaluation.geometry import compute_alignment_and_uniformity, compute_anisotropy
from embedlab.evaluation.retrieval_eval import score_retrieval_from_embeddings
from embedlab.evaluation.sts_eval import compute_sts_metrics
from embedlab.model.normalize import slice_and_normalize


def evaluate_matryoshka_suite(
    embedder: Any,
    tokenizer: Any,
    sts_records: Sequence[dict[str, Any]],
    retrieval_corpus: Sequence[dict[str, str]],
    retrieval_queries: Sequence[dict[str, Any]],
    matryoshka_dims: Sequence[int] = (768, 512, 256, 128, 64),
    retrieval_ks: Sequence[int] = (1, 5, 10),
    batch_size: int = 32,
    max_length: int = 256,
    device: torch.device | None = None,
) -> dict[str, Any]:
    """Encode once at full hidden size, then evaluate every nested Matryoshka dimension."""
    dims = sorted({int(d) for d in matryoshka_dims if int(d) <= embedder.hidden_size}, reverse=True)
    if not dims:
        raise ValueError(f"No valid matryoshka_dims for hidden_size={embedder.hidden_size}")

    # Encode all evaluation corpora once at full dimension.
    sts_a = [r["sentence1"] for r in sts_records]
    sts_b = [r["sentence2"] for r in sts_records]
    sts_scores = [float(r["score"]) for r in sts_records]

    sts_emb_a = embedder.encode(
        sts_a,
        tokenizer=tokenizer,
        mode="query",
        batch_size=batch_size,
        max_length=max_length,
        device=device,
    )
    sts_emb_b = embedder.encode(
        sts_b,
        tokenizer=tokenizer,
        mode="query",
        batch_size=batch_size,
        max_length=max_length,
        device=device,
    )

    corpus_ids = [r["doc_id"] for r in retrieval_corpus]
    corpus_texts = [r["text"] for r in retrieval_corpus]
    query_texts = [r["query"] for r in retrieval_queries]

    corpus_emb = embedder.encode(
        corpus_texts,
        tokenizer=tokenizer,
        mode="passage",
        batch_size=batch_size,
        max_length=max_length,
        device=device,
    )
    query_emb = embedder.encode(
        query_texts,
        tokenizer=tokenizer,
        mode="query",
        batch_size=batch_size,
        max_length=max_length,
        device=device,
    )

    # Identify high-similarity STS positive pairs (normalized score >= 0.8 on 0-1 or >= 4.0 on 0-5).
    max_sts_score = max(sts_scores) if sts_scores else 1.0
    pos_threshold = 4.0 if max_sts_score > 1.5 else 0.8
    pos_mask = torch.tensor([s >= pos_threshold for s in sts_scores], dtype=torch.bool)
    if pos_mask.sum().item() < 10:
        # Fallback to top 20% pairs if dataset scaling differs.
        top_n = max(1, len(sts_scores) // 5)
        top_idx = torch.topk(torch.tensor(sts_scores), k=top_n).indices
        pos_mask = torch.zeros(len(sts_scores), dtype=torch.bool)
        pos_mask[top_idx] = True

    per_dim: dict[str, dict[str, Any]] = {}
    for dim in dims:
        sts_a_d = slice_and_normalize(sts_emb_a, dim=dim)
        sts_b_d = slice_and_normalize(sts_emb_b, dim=dim)
        corpus_d = slice_and_normalize(corpus_emb, dim=dim)
        query_d = slice_and_normalize(query_emb, dim=dim)

        sts_metrics = compute_sts_metrics(sts_a_d, sts_b_d, sts_scores)
        ret_metrics = score_retrieval_from_embeddings(
            query_embs=query_d,
            corpus_embs=corpus_d,
            corpus_ids=corpus_ids,
            query_records=retrieval_queries,
            ks=retrieval_ks,
        )
        aniso = compute_anisotropy(corpus_d, max_pairs=2000, seed=42)
        align_unif = compute_alignment_and_uniformity(
            pos_a=sts_a_d[pos_mask],
            pos_b=sts_b_d[pos_mask],
            all_embeddings=corpus_d,
        )

        per_dim[str(dim)] = {
            "dim": dim,
            "sts_spearman": sts_metrics["spearman"],
            "sts_pearson": sts_metrics["pearson"],
            "anisotropy": aniso["mean_random_cos_sim"],
            "alignment": align_unif["alignment"],
            "uniformity": align_unif["uniformity"],
            **{k: v for k, v in ret_metrics.items() if k != "num_queries"},
        }

    full_dim = dims[0]
    headline = dict(per_dim[str(full_dim)])
    return {
        "full_dim": full_dim,
        "dims": dims,
        "per_dim": per_dim,
        "headline": headline,
    }
