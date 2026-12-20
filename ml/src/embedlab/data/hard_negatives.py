"""Hand-coded BM25 hard negative miner with false-negative Jaccard filtering."""

from __future__ import annotations

import re
from typing import Sequence

import numpy as np
from rank_bm25 import BM25Okapi


_TOKEN_PATTERN = re.compile(r"[a-z0-9]+")


def tokenize_for_bm25(text: str) -> list[str]:
    """Lowercase alphanumeric word tokenization for BM25 lexical scoring."""
    return _TOKEN_PATTERN.findall(text.lower())


def jaccard_similarity(tokens_a: set[str], tokens_b: set[str]) -> float:
    """Compute Jaccard overlap between two token sets in [0.0, 1.0]."""
    if not tokens_a or not tokens_b:
        return 0.0
    union = tokens_a | tokens_b
    return len(tokens_a & tokens_b) / len(union)


class BM25HardNegativeMiner:
    """Mines lexically similar non-matching passages while filtering near-duplicate false negatives."""

    def __init__(self, corpus: Sequence[str]) -> None:
        cleaned: list[str] = []
        seen_norm: set[str] = set()
        for doc in corpus:
            text = doc.strip()
            if not text:
                continue
            norm = " ".join(text.lower().split())
            if norm not in seen_norm:
                seen_norm.add(norm)
                cleaned.append(text)

        if not cleaned:
            raise ValueError("BM25HardNegativeMiner requires at least one non-empty document.")

        self.corpus = cleaned
        self._norm_corpus = [" ".join(d.lower().split()) for d in self.corpus]
        self._tokenized_corpus = [tokenize_for_bm25(doc) for doc in self.corpus]
        self._token_sets = [set(toks) for toks in self._tokenized_corpus]
        self._bm25 = BM25Okapi(self._tokenized_corpus)

    def mine(
        self,
        query: str,
        positives: Sequence[str],
        top_k: int = 25,
        max_jaccard_with_positive: float = 0.70,
        num_negatives: int = 1,
    ) -> list[str]:
        """Return up to `num_negatives` hard negatives that are not false-negative paraphrases."""
        if num_negatives < 1:
            raise ValueError(f"num_negatives must be >= 1, got {num_negatives}")

        query_norm = " ".join(query.strip().lower().split())
        pos_norms = {" ".join(p.strip().lower().split()) for p in positives if p.strip()}
        pos_token_sets = [set(tokenize_for_bm25(p)) for p in positives if p.strip()]

        q_tokens = tokenize_for_bm25(query)
        scores = np.asarray(self._bm25.get_scores(q_tokens), dtype=np.float32)

        k = min(max(top_k, num_negatives * 5), len(self.corpus))
        if k == len(self.corpus):
            candidate_indices = np.argsort(-scores)
        else:
            top_part = np.argpartition(-scores, k - 1)[:k]
            candidate_indices = top_part[np.argsort(-scores[top_part])]

        selected: list[str] = []
        selected_indices: set[int] = set()

        for idx in candidate_indices.tolist():
            cand_norm = self._norm_corpus[idx]
            if cand_norm == query_norm or cand_norm in pos_norms:
                continue

            cand_tokens = self._token_sets[idx]
            if any(
                jaccard_similarity(cand_tokens, p_set) >= max_jaccard_with_positive
                for p_set in pos_token_sets
            ):
                continue

            selected.append(self.corpus[idx])
            selected_indices.add(idx)
            if len(selected) == num_negatives:
                return selected

        # Deterministic fallback if all top-k candidates were filtered out.
        for idx, cand_norm in enumerate(self._norm_corpus):
            if idx in selected_indices:
                continue
            if cand_norm == query_norm or cand_norm in pos_norms:
                continue
            selected.append(self.corpus[idx])
            selected_indices.add(idx)
            if len(selected) == num_negatives:
                break

        return selected
