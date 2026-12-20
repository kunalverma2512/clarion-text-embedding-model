"""Scientific evaluation suite for embedding geometry, STS, retrieval, and MRL."""

from embedlab.evaluation.geometry import compute_alignment_and_uniformity, compute_anisotropy
from embedlab.evaluation.matryoshka_eval import evaluate_matryoshka_suite
from embedlab.evaluation.retrieval_eval import (
    evaluate_retrieval,
    mrr_at_k,
    ndcg_at_k,
    recall_at_k,
    score_retrieval_from_embeddings,
)
from embedlab.evaluation.sts_eval import compute_sts_metrics, evaluate_sts

__all__ = [
    "compute_alignment_and_uniformity",
    "compute_anisotropy",
    "compute_sts_metrics",
    "evaluate_matryoshka_suite",
    "evaluate_retrieval",
    "evaluate_sts",
    "mrr_at_k",
    "ndcg_at_k",
    "recall_at_k",
    "score_retrieval_from_embeddings",
]
