"""Deterministic 2D SVD/PCA projection for visualizing vector space geometry."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Sequence

import numpy as np
import torch

from app.core.config import Settings
from app.services.model_service import LazyModelService
from embedlab.model.normalize import slice_and_normalize


def compute_pca_2d(vectors: np.ndarray) -> tuple[np.ndarray, list[float]]:
    """Project (N, D) vectors to (N, 2) via deterministic SVD without external UMAP bloat."""
    if vectors.ndim != 2 or vectors.shape[0] < 2:
        raise ValueError("compute_pca_2d requires at least 2 vectors.")

    centered = vectors.astype(np.float64) - vectors.mean(axis=0, keepdims=True)
    u, s, _ = np.linalg.svd(centered, full_matrices=False)
    coords = u[:, :2] * s[:2]
    if coords.shape[1] < 2:
        pad = np.zeros((coords.shape[0], 2 - coords.shape[1]), dtype=np.float64)
        coords = np.concatenate([coords, pad], axis=1)

    total_var = float(np.sum(s**2))
    if total_var <= 1e-12:
        explained = [0.0, 0.0]
    else:
        ratios = (s[:2] ** 2) / total_var
        explained = [round(float(ratios[i]) if i < len(ratios) else 0.0, 4) for i in range(2)]

    return coords, explained


class Geometry2DService:
    """Provides 2D projections for Showcase Before-vs-After and Live Custom sentences."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._baseline_items = self._load_items(
            settings.resolved_baseline_model_dir / "showcase_snapshot.json"
        )
        self._trained_items = self._load_items(
            settings.resolved_trained_model_dir / "showcase_snapshot.json"
        )

    @staticmethod
    def _load_items(snapshot_path: Path) -> list[dict[str, Any]]:
        if not snapshot_path.is_file():
            return []
        payload = json.loads(snapshot_path.read_text(encoding="utf-8"))
        return payload.get("sentences", [])

    def project_showcase(self, dim: int = 768) -> dict[str, Any]:
        if not self._baseline_items or not self._trained_items:
            raise FileNotFoundError(
                "Showcase snapshots missing. Run eval_baseline.py and eval_model.py first."
            )

        def _project_items(items: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], list[float]]:
            vecs = torch.tensor([s["embedding"] for s in items], dtype=torch.float32)
            sliced = slice_and_normalize(vecs, dim=dim).numpy()
            coords, explained = compute_pca_2d(sliced)
            points = [
                {
                    "id": item["id"],
                    "topic": item["topic"],
                    "text": item["text"],
                    "x": round(float(coords[i, 0]), 5),
                    "y": round(float(coords[i, 1]), 5),
                }
                for i, item in enumerate(items)
            ]
            return points, explained

        base_points, _ = _project_items(self._baseline_items)
        trained_points, trained_var = _project_items(self._trained_items)

        return {
            "source": "showcase_before_after",
            "dim": dim,
            "method": "pca_svd",
            "explained_variance_ratio": trained_var,
            "baseline_points": base_points,
            "trained_points": trained_points,
        }

    def project_custom_live(
        self,
        texts: Sequence[str],
        topics: Sequence[str] | None,
        dim: int,
        model_service: LazyModelService,
    ) -> dict[str, Any]:
        if len(texts) < 2:
            raise ValueError("Custom 2D projection requires at least 2 texts.")

        vectors, _, _ = model_service.encode(texts=texts, mode="query", dim=dim, model_key="trained")
        coords, explained = compute_pca_2d(np.asarray(vectors, dtype=np.float32))
        resolved_topics = (
            list(topics)
            if topics and len(topics) == len(texts)
            else ["custom"] * len(texts)
        )
        trained_points = [
            {
                "id": f"custom_{i:02d}",
                "topic": resolved_topics[i],
                "text": texts[i],
                "x": round(float(coords[i, 0]), 5),
                "y": round(float(coords[i, 1]), 5),
            }
            for i in range(len(texts))
        ]
        return {
            "source": "custom_live",
            "dim": dim,
            "method": "pca_svd",
            "explained_variance_ratio": explained,
            "baseline_points": [],
            "trained_points": trained_points,
        }
