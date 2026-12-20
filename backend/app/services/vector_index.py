"""In-memory Matryoshka semantic search index over curated showcase passages."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import torch

from app.core.config import Settings
from embedlab.model.normalize import slice_and_normalize


class ShowcaseSearchIndex:
    """Loads precomputed 768-d showcase embeddings for instant Matryoshka dimension search."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._corpora: dict[str, dict[str, Any]] = {}
        self._load_snapshot("trained", settings.resolved_trained_model_dir / "showcase_snapshot.json")
        self._load_snapshot("baseline", settings.resolved_baseline_model_dir / "showcase_snapshot.json")

    def _load_snapshot(self, model_key: str, snapshot_path: Path) -> None:
        if not snapshot_path.is_file():
            return
        payload = json.loads(snapshot_path.read_text(encoding="utf-8"))
        sentences = payload.get("sentences", [])
        if not sentences:
            return
        vectors = torch.tensor([s["embedding"] for s in sentences], dtype=torch.float32)
        self._corpora[model_key] = {
            "items": [
                {"id": s["id"], "topic": s["topic"], "text": s["text"]}
                for s in sentences
            ],
            "vectors": vectors,
        }

    def search(
        self,
        query_embedding: list[float],
        dim: int = 768,
        top_k: int = 5,
        model_key: str = "trained",
    ) -> list[dict[str, Any]]:
        corpus = self._corpora.get(model_key)
        if corpus is None:
            raise FileNotFoundError(
                f"Showcase corpus snapshot not found for model='{model_key}'."
            )

        q_tensor = torch.tensor([query_embedding], dtype=torch.float32)
        q_sliced = slice_and_normalize(q_tensor, dim=dim)
        c_sliced = slice_and_normalize(corpus["vectors"], dim=dim)

        scores = (q_sliced @ c_sliced.T).squeeze(0)
        k = min(top_k, len(corpus["items"]))
        top_vals, top_idx = torch.topk(scores, k=k)

        results: list[dict[str, Any]] = []
        for rank, (idx, score) in enumerate(zip(top_idx.tolist(), top_vals.tolist()), start=1):
            item = corpus["items"][idx]
            results.append(
                {
                    "rank": rank,
                    "id": item["id"],
                    "topic": item["topic"],
                    "text": item["text"],
                    "score": round(float(score), 4),
                }
            )
        return results
