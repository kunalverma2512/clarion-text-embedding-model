"""Thread-safe lazy model loader and live inference engine reusing embedlab.model."""

from __future__ import annotations

import json
from pathlib import Path
import threading
import time
from typing import Any, Sequence

import torch
import torch.nn.functional as F
from transformers import AutoTokenizer

from app.core.config import Settings
from embedlab.model import ModernBERTEmbedder, slice_and_normalize
from embedlab.utils import resolve_device


class LiveInferenceDisabledError(RuntimeError):
    """Raised when a live inference endpoint is called while Showcase Mode is active."""


class LazyModelService:
    """Loads ModernBERTEmbedder lazily and enforces the LIVE_INFERENCE_ENABLED switch."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.device = resolve_device(settings.device)
        self._lock = threading.Lock()

        self._trained_model: ModernBERTEmbedder | None = None
        self._trained_tokenizer: Any = None
        self._baseline_model: ModernBERTEmbedder | None = None
        self._baseline_tokenizer: Any = None

    @property
    def trained_loaded(self) -> bool:
        return self._trained_model is not None

    @property
    def baseline_loaded(self) -> bool:
        return self._baseline_model is not None

    def read_trained_manifest(self) -> dict[str, Any] | None:
        manifest_path = self.settings.resolved_trained_model_dir / "manifest.json"
        if not manifest_path.is_file():
            return None
        return json.loads(manifest_path.read_text(encoding="utf-8"))

    def _require_live_enabled(self) -> None:
        if not self.settings.live_inference_enabled:
            raise LiveInferenceDisabledError(
                "Live inference is currently paused (Showcase Mode). "
                "All benchmarks, training logs, and precomputed labs remain available."
            )

    def _ensure_trained(self) -> tuple[ModernBERTEmbedder, Any]:
        self._require_live_enabled()
        with self._lock:
            if self._trained_model is None:
                model_dir = self.settings.resolved_trained_model_dir
                if not model_dir.is_dir():
                    raise FileNotFoundError(f"Trained model directory not found: {model_dir}")
                self._trained_tokenizer = AutoTokenizer.from_pretrained(str(model_dir))
                model = ModernBERTEmbedder.from_pretrained(model_dir).to(self.device)
                model.eval()
                self._trained_model = model
        return self._trained_model, self._trained_tokenizer

    def _ensure_baseline(self) -> tuple[ModernBERTEmbedder, Any]:
        self._require_live_enabled()
        if not self.settings.allow_baseline_on_demand:
            raise LiveInferenceDisabledError("On-demand raw baseline loading is disabled.")
        with self._lock:
            if self._baseline_model is None:
                backbone = self.settings.baseline_backbone
                self._baseline_tokenizer = AutoTokenizer.from_pretrained(backbone)
                model = ModernBERTEmbedder.from_pretrained(
                    backbone,
                    matryoshka_dims=self.settings.matryoshka_dims,
                ).to(self.device)
                model.eval()
                self._baseline_model = model
        return self._baseline_model, self._baseline_tokenizer

    def get_model_pair(self, model_key: str) -> tuple[ModernBERTEmbedder, Any]:
        if model_key == "trained":
            return self._ensure_trained()
        if model_key == "baseline":
            return self._ensure_baseline()
        raise ValueError(f"Unknown model_key '{model_key}'.")

    def encode(
        self,
        texts: Sequence[str],
        mode: str = "query",
        dim: int = 768,
        model_key: str = "trained",
    ) -> tuple[list[list[float]], list[float], float]:
        embedder, tokenizer = self.get_model_pair(model_key)
        t0 = time.perf_counter()
        embs = embedder.encode(
            texts,
            tokenizer=tokenizer,
            mode=mode,
            batch_size=min(len(texts), 32),
            truncate_dim=dim,
            device=self.device,
        )
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        norms = [round(float(x), 6) for x in torch.linalg.vector_norm(embs, dim=-1).tolist()]
        vectors = [[round(float(v), 6) for v in row] for row in embs.tolist()]
        return vectors, norms, latency_ms

    def compare(
        self,
        text_a: str,
        text_b: str,
        mode: str = "query",
        dim: int = 768,
        include_baseline: bool = True,
    ) -> dict[str, Any]:
        trained, trained_tok = self._ensure_trained()
        t0 = time.perf_counter()

        # Encode once at full dimension so we can compute the entire Matryoshka curve in zero extra forward passes.
        full_embs = trained.encode(
            [text_a, text_b],
            tokenizer=trained_tok,
            mode=mode,
            batch_size=2,
            device=self.device,
        )
        matryoshka_curve: dict[str, float] = {}
        for m_dim in self.settings.matryoshka_dims:
            if m_dim <= trained.hidden_size:
                sliced = slice_and_normalize(full_embs, dim=m_dim)
                sim = float((sliced[0] @ sliced[1]).item())
                matryoshka_curve[str(m_dim)] = round(sim, 4)

        trained_cosine = matryoshka_curve.get(str(dim))
        if trained_cosine is None:
            sliced = slice_and_normalize(full_embs, dim=dim)
            trained_cosine = round(float((sliced[0] @ sliced[1]).item()), 4)

        baseline_cosine: float | None = None
        delta: float | None = None
        if include_baseline and self.settings.allow_baseline_on_demand:
            baseline, base_tok = self._ensure_baseline()
            base_embs = baseline.encode(
                [text_a, text_b],
                tokenizer=base_tok,
                mode=mode,
                batch_size=2,
                truncate_dim=dim,
                device=self.device,
            )
            baseline_cosine = round(
                float((F.normalize(base_embs[0], dim=0) @ F.normalize(base_embs[1], dim=0)).item()),
                4,
            )
            delta = round(trained_cosine - baseline_cosine, 4)

        latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return {
            "dim": dim,
            "mode": mode,
            "trained_cosine": trained_cosine,
            "baseline_cosine": baseline_cosine,
            "delta": delta,
            "matryoshka_curve": matryoshka_curve,
            "latency_ms": latency_ms,
        }

    def inspect(self, text: str, mode: str = "query", max_length: int = 128) -> dict[str, Any]:
        trained, trained_tok = self._ensure_trained()
        t0 = time.perf_counter()
        info = trained.inspect_tokens(
            text=text,
            tokenizer=trained_tok,
            mode=mode,
            max_length=max_length,
            device=self.device,
        )
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        mask = info["attention_mask"]
        real_count = sum(1 for m in mask if int(m) == 1)
        pad_count = len(mask) - real_count
        vec = torch.tensor(info["embedding"], dtype=torch.float32)
        vec_norm = round(float(torch.linalg.vector_norm(vec).item()), 6)

        return {
            "formatted_text": info["formatted_text"],
            "tokens": info["tokens"],
            "input_ids": info["input_ids"],
            "attention_mask": mask,
            "real_token_count": real_count,
            "padding_token_count": pad_count,
            "token_norms": info["token_norms"],
            "embedding_preview": [round(float(x), 6) for x in info["embedding"][:16]],
            "embedding_dim": len(info["embedding"]),
            "embedding_norm": vec_norm,
            "latency_ms": latency_ms,
        }
