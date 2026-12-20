"""Unit tests for Phase 3 data pipeline, BM25 hard negative mining, geometry, and retrieval metrics."""

from __future__ import annotations

import math

import torch
import torch.nn.functional as F

from embedlab.data import (
    BM25HardNegativeMiner,
    TripletCollator,
    TripletDataset,
    write_jsonl,
)
from embedlab.data.downloader import pick_hardest_row_negative
from embedlab.evaluation import (
    compute_alignment_and_uniformity,
    compute_anisotropy,
    mrr_at_k,
    ndcg_at_k,
    recall_at_k,
    score_retrieval_from_embeddings,
)


class _DummyTokenizer:
    """Minimal word-to-ID tokenizer for testing TripletCollator offline."""

    def __call__(
        self,
        texts,
        padding=True,
        truncation=True,
        max_length=256,
        return_tensors="pt",
    ):
        encoded = []
        for t in texts:
            toks = [1 + (abs(hash(w)) % 99) for w in t.split()][:max_length]
            if not toks:
                toks = [1]
            encoded.append(toks)

        max_len = max(len(seq) for seq in encoded) if padding else len(encoded[0])
        ids, masks = [], []
        for seq in encoded:
            pad_n = max_len - len(seq)
            ids.append(seq + [0] * pad_n)
            masks.append([1] * len(seq) + [0] * pad_n)

        return {
            "input_ids": torch.tensor(ids, dtype=torch.long),
            "attention_mask": torch.tensor(masks, dtype=torch.long),
        }


def test_bm25_hard_negative_miner_picks_lexical_lookalike_and_filters_false_negatives() -> None:
    query = "how to boil pasta properly"
    positive = "bring salted water to a boil and cook pasta for ten minutes"
    false_negative_clone = "bring salted water to a boil and cook pasta for nine minutes"
    hard_negative = "how to boil white rice properly on a kitchen stove"
    easy_negative = "jupiter is the largest planet in our solar system"

    corpus = [positive, false_negative_clone, hard_negative, easy_negative]
    miner = BM25HardNegativeMiner(corpus)
    mined = miner.mine(
        query=query,
        positives=[positive],
        top_k=10,
        max_jaccard_with_positive=0.70,
        num_negatives=1,
    )

    assert len(mined) == 1
    assert mined[0] == hard_negative


def test_triplet_dataset_and_collator_prefixes_and_shapes(tmp_path) -> None:
    jsonl_path = tmp_path / "triplets.jsonl"
    write_jsonl(
        jsonl_path,
        [
            {
                "query": "what is attention?",
                "positive": "attention computes weighted averages of values.",
                "negative": "jupiter is a gas giant.",
            },
            {
                "query": "query: already prefixed query",
                "positive": "passage: already prefixed passage.",
                "negative": "unrelated text",
            },
        ],
    )

    ds = TripletDataset(jsonl_path, query_prefix="query: ", passage_prefix="passage: ")
    assert len(ds) == 2
    assert ds[0]["query"] == "query: what is attention?"
    assert ds[0]["positive"] == "passage: attention computes weighted averages of values."
    assert ds[1]["query"] == "query: already prefixed query"
    assert ds[1]["positive"] == "passage: already prefixed passage."

    collator = TripletCollator(tokenizer=_DummyTokenizer(), max_length=32)
    batch = collator([ds[0], ds[1]])
    assert set(batch.keys()) == {
        "query_input_ids",
        "query_attention_mask",
        "pos_input_ids",
        "pos_attention_mask",
        "neg_input_ids",
        "neg_attention_mask",
    }
    assert batch["query_input_ids"].shape[0] == 2
    assert batch["query_input_ids"].shape == batch["query_attention_mask"].shape


def test_geometry_anisotropy_alignment_uniformity() -> None:
    # Collapsed cone: all vectors nearly identical -> anisotropy ~ 1.0, poor uniformity.
    base = torch.tensor([[1.0, 0.0, 0.0, 0.0]], dtype=torch.float32)
    collapsed = F.normalize(base.repeat(8, 1) + 0.001 * torch.randn(8, 4), dim=-1)
    aniso_collapsed = compute_anisotropy(collapsed, max_pairs=200, seed=42)
    geom_collapsed = compute_alignment_and_uniformity(collapsed[:4], collapsed[:4], collapsed)

    # Spread out orthogonal/antipodal vectors -> anisotropy near 0 or negative, much lower uniformity.
    spread = torch.cat([torch.eye(4), -torch.eye(4)], dim=0)
    aniso_spread = compute_anisotropy(spread, max_pairs=200, seed=42)
    geom_spread = compute_alignment_and_uniformity(spread[:4], spread[:4], spread)

    assert aniso_collapsed["mean_random_cos_sim"] > 0.99
    assert aniso_spread["mean_random_cos_sim"] < 0.2
    assert geom_spread["uniformity"] < geom_collapsed["uniformity"]
    assert geom_spread["alignment"] < 1e-5


def test_retrieval_metrics_exact_values() -> None:
    ranked = ["d2", "d1", "d3", "d4"]
    rel = {"d1", "d3"}

    assert recall_at_k(ranked, rel, 1) == 0.0
    assert recall_at_k(ranked, rel, 2) == 0.5
    assert recall_at_k(ranked, rel, 3) == 1.0
    assert mrr_at_k(ranked, rel, 3) == 0.5

    expected_dcg = (1.0 / math.log2(2 + 1)) + (1.0 / math.log2(3 + 1))
    expected_idcg = (1.0 / math.log2(1 + 1)) + (1.0 / math.log2(2 + 1))
    assert abs(ndcg_at_k(ranked, rel, 3) - (expected_dcg / expected_idcg)) < 1e-6

    corpus_ids = ["d0", "d1", "d2"]
    corpus_embs = torch.eye(3)
    query_embs = torch.tensor([[0.0, 1.0, 0.0], [0.0, 0.1, 0.9]])
    query_records = [
        {"query_id": "q0", "query": "a", "relevant_doc_ids": ["d1"]},
        {"query_id": "q1", "query": "b", "relevant_doc_ids": ["d2"]},
    ]
    scores = score_retrieval_from_embeddings(
        query_embs=query_embs,
        corpus_embs=corpus_embs,
        corpus_ids=corpus_ids,
        query_records=query_records,
        ks=(1, 3),
    )
    assert scores["recall@1"] == 1.0
    assert scores["mrr@3"] == 1.0
    assert scores["ndcg@3"] == 1.0


def test_pick_hardest_row_negative_filters_false_negatives() -> None:
    query = "why does ice float on liquid water"
    pos = "ice floats because hydrogen bonds form an open crystal lattice less dense than liquid water"
    near_clone = "ice floats because hydrogen bonds form an open crystal lattice less dense than liquid water today"
    hard_neg = "liquid water boils at 100 degrees celsius while ice melts at zero degrees"
    weak_neg = "mount everest is the tallest mountain on earth"

    picked = pick_hardest_row_negative(
        query=query,
        positives=[pos],
        unselected=[near_clone, weak_neg, hard_neg],
        max_jaccard_with_positive=0.70,
    )
    assert picked == hard_neg
