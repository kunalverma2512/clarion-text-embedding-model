"""Retrieval evaluation metrics: Recall@K, MRR@K, and NDCG@K."""

from __future__ import annotations

import math
from typing import Any, Sequence

import torch
import torch.nn.functional as F


def recall_at_k(ranked_doc_ids: Sequence[str], relevant_doc_ids: set[str], k: int) -> float:
    """Fraction of relevant documents retrieved within top k (for binary relevance)."""
    if not relevant_doc_ids or k <= 0:
        return 0.0
    hits = sum(1 for doc_id in ranked_doc_ids[:k] if doc_id in relevant_doc_ids)
    return hits / len(relevant_doc_ids)


def mrr_at_k(ranked_doc_ids: Sequence[str], relevant_doc_ids: set[str], k: int) -> float:
    """Reciprocal rank of the first relevant document within top k."""
    if not relevant_doc_ids or k <= 0:
        return 0.0
    for idx, doc_id in enumerate(ranked_doc_ids[:k], start=1):
        if doc_id in relevant_doc_ids:
            return 1.0 / idx
    return 0.0


def ndcg_at_k(ranked_doc_ids: Sequence[str], relevant_doc_ids: set[str], k: int) -> float:
    """Normalized Discounted Cumulative Gain at k for binary relevance."""
    if not relevant_doc_ids or k <= 0:
        return 0.0
    dcg = 0.0
    for idx, doc_id in enumerate(ranked_doc_ids[:k], start=1):
        if doc_id in relevant_doc_ids:
            dcg += 1.0 / math.log2(idx + 1)

    ideal_hits = min(len(relevant_doc_ids), k)
    idcg = sum(1.0 / math.log2(idx + 1) for idx in range(1, ideal_hits + 1))
    return dcg / idcg if idcg > 0.0 else 0.0


def score_retrieval_from_embeddings(
    query_embs: torch.Tensor,
    corpus_embs: torch.Tensor,
    corpus_ids: Sequence[str],
    query_records: Sequence[dict[str, Any]],
    ks: Sequence[int] = (1, 5, 10),
) -> dict[str, float]:
    """Compute Recall@K, MRR@max_k, and NDCG@max_k from precomputed embeddings."""
    if query_embs.shape[0] != len(query_records):
        raise ValueError("query_embs count must match query_records length.")
    if corpus_embs.shape[0] != len(corpus_ids):
        raise ValueError("corpus_embs count must match corpus_ids length.")

    q = F.normalize(query_embs.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12)
    c = F.normalize(corpus_embs.to(dtype=torch.float32, device="cpu"), p=2, dim=-1, eps=1e-12)

    sorted_ks = sorted(set(int(k) for k in ks if int(k) > 0))
    max_k = min(max(sorted_ks), len(corpus_ids))

    sim = q @ c.T
    _, top_indices = torch.topk(sim, k=max_k, dim=-1)
    top_indices_list = top_indices.tolist()

    recall_totals = {k: 0.0 for k in sorted_ks}
    mrr_total = 0.0
    ndcg_total = 0.0

    for row_idx, q_rec in enumerate(query_records):
        rel = set(q_rec["relevant_doc_ids"])
        ranked_ids = [corpus_ids[i] for i in top_indices_list[row_idx]]
        for k in sorted_ks:
            recall_totals[k] += recall_at_k(ranked_ids, rel, min(k, max_k))
        mrr_total += mrr_at_k(ranked_ids, rel, max_k)
        ndcg_total += ndcg_at_k(ranked_ids, rel, max_k)

    num_q = max(1, len(query_records))
    metrics = {f"recall@{k}": round(recall_totals[k] / num_q, 6) for k in sorted_ks}
    metrics[f"mrr@{max_k}"] = round(mrr_total / num_q, 6)
    metrics[f"ndcg@{max_k}"] = round(ndcg_total / num_q, 6)
    metrics["num_queries"] = len(query_records)
    return metrics


def evaluate_retrieval(
    embedder: Any,
    tokenizer: Any,
    corpus_records: Sequence[dict[str, str]],
    query_records: Sequence[dict[str, Any]],
    ks: Sequence[int] = (1, 5, 10),
    batch_size: int = 32,
    max_length: int = 256,
    truncate_dim: int | None = None,
    device: torch.device | None = None,
) -> dict[str, float]:
    """Encode retrieval corpus & queries and compute Recall@K, MRR, and NDCG."""
    corpus_ids = [r["doc_id"] for r in corpus_records]
    corpus_texts = [r["text"] for r in corpus_records]
    query_texts = [r["query"] for r in query_records]

    corpus_embs = embedder.encode(
        corpus_texts,
        tokenizer=tokenizer,
        mode="passage",
        batch_size=batch_size,
        max_length=max_length,
        truncate_dim=truncate_dim,
        device=device,
    )
    query_embs = embedder.encode(
        query_texts,
        tokenizer=tokenizer,
        mode="query",
        batch_size=batch_size,
        max_length=max_length,
        truncate_dim=truncate_dim,
        device=device,
    )
    return score_retrieval_from_embeddings(
        query_embs=query_embs,
        corpus_embs=corpus_embs,
        corpus_ids=corpus_ids,
        query_records=query_records,
        ks=ks,
    )
