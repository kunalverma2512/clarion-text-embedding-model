"""ModernBERT embedding model combining backbone, masked mean pooling, and L2 normalization."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Sequence

import torch
import torch.nn as nn
from transformers import AutoModel

from embedlab.model.normalize import L2Normalization, slice_and_normalize
from embedlab.model.pooling import AttentionMaskedMeanPooling


class ModernBERTEmbedder(nn.Module):
    """Era 5 text embedding model with task prefixes and Matryoshka support."""

    def __init__(
        self,
        backbone: nn.Module,
        backbone_name: str,
        query_prefix: str = "query: ",
        passage_prefix: str = "passage: ",
        matryoshka_dims: Sequence[int] = (768, 512, 256, 128, 64),
    ) -> None:
        super().__init__()
        self.backbone = backbone
        self.backbone_name = backbone_name
        self.hidden_size = int(backbone.config.hidden_size)
        self.query_prefix = query_prefix
        self.passage_prefix = passage_prefix

        filtered_dims = [int(d) for d in matryoshka_dims if int(d) <= self.hidden_size]
        if not filtered_dims:
            raise ValueError(
                f"No matryoshka_dims={list(matryoshka_dims)} fit within hidden_size={self.hidden_size}."
            )
        self.matryoshka_dims = filtered_dims

        self.pooling = AttentionMaskedMeanPooling()
        self.normalize = L2Normalization()

    @classmethod
    def from_backbone(
        cls,
        backbone: nn.Module,
        backbone_name: str = "custom",
        query_prefix: str = "query: ",
        passage_prefix: str = "passage: ",
        matryoshka_dims: Sequence[int] = (768, 512, 256, 128, 64),
    ) -> ModernBERTEmbedder:
        """Construct an embedder directly from an already-instantiated backbone."""
        return cls(
            backbone=backbone,
            backbone_name=backbone_name,
            query_prefix=query_prefix,
            passage_prefix=passage_prefix,
            matryoshka_dims=matryoshka_dims,
        )

    @classmethod
    def from_pretrained(
        cls,
        model_name_or_path: str | Path,
        query_prefix: str | None = None,
        passage_prefix: str | None = None,
        matryoshka_dims: Sequence[int] | None = None,
        **hf_kwargs: Any,
    ) -> ModernBERTEmbedder:
        """Load a pretrained Hugging Face backbone or a saved embedlab artifact directory."""
        model_path = Path(model_name_or_path)
        manifest_path = model_path / "manifest.json"
        manifest: dict[str, Any] = {}
        if manifest_path.is_file():
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

        backbone_name = manifest.get("backbone_name", str(model_name_or_path))
        resolved_query_prefix = (
            query_prefix if query_prefix is not None else manifest.get("query_prefix", "query: ")
        )
        resolved_passage_prefix = (
            passage_prefix
            if passage_prefix is not None
            else manifest.get("passage_prefix", "passage: ")
        )
        resolved_dims = (
            matryoshka_dims
            if matryoshka_dims is not None
            else manifest.get("matryoshka_dims", (768, 512, 256, 128, 64))
        )

        backbone = AutoModel.from_pretrained(str(model_name_or_path), **hf_kwargs)
        return cls(
            backbone=backbone,
            backbone_name=backbone_name,
            query_prefix=resolved_query_prefix,
            passage_prefix=resolved_passage_prefix,
            matryoshka_dims=resolved_dims,
        )

    def format_texts(self, texts: Sequence[str], mode: str = "raw") -> list[str]:
        """Prepend asymmetric task prefixes without double-prefixing."""
        if mode == "raw":
            return list(texts)
        if mode == "query":
            prefix = self.query_prefix
        elif mode == "passage":
            prefix = self.passage_prefix
        else:
            raise ValueError(f"Unsupported mode '{mode}'. Expected 'query', 'passage', or 'raw'.")

        formatted: list[str] = []
        for text in texts:
            if prefix and not text.startswith(prefix):
                formatted.append(f"{prefix}{text}")
            else:
                formatted.append(text)
        return formatted

    def forward(
        self,
        input_ids: torch.Tensor,
        attention_mask: torch.Tensor,
        normalize_output: bool = True,
        truncate_dim: int | None = None,
    ) -> torch.Tensor:
        outputs = self.backbone(input_ids=input_ids, attention_mask=attention_mask)
        pooled = self.pooling(outputs.last_hidden_state, attention_mask)

        if truncate_dim is not None:
            if normalize_output:
                return slice_and_normalize(pooled, dim=truncate_dim)
            if truncate_dim < 1 or truncate_dim > pooled.shape[-1]:
                raise ValueError(
                    f"Requested truncate_dim={truncate_dim} is outside valid range [1, {pooled.shape[-1]}]."
                )
            return pooled[..., :truncate_dim]

        if normalize_output:
            return self.normalize(pooled)
        return pooled

    def encode(
        self,
        texts: Sequence[str],
        tokenizer: Any,
        mode: str = "raw",
        batch_size: int = 32,
        max_length: int = 256,
        truncate_dim: int | None = None,
        device: torch.device | None = None,
    ) -> torch.Tensor:
        """Encode a list of texts into CPU float32 embeddings without gradients."""
        formatted = self.format_texts(texts, mode=mode)
        if not formatted:
            out_dim = truncate_dim if truncate_dim is not None else self.hidden_size
            return torch.empty((0, out_dim), dtype=torch.float32)

        target_device = device or next(self.parameters()).device
        was_training = self.training
        self.eval()

        batches: list[torch.Tensor] = []
        try:
            with torch.no_grad():
                for start in range(0, len(formatted), batch_size):
                    chunk = formatted[start : start + batch_size]
                    encoded = tokenizer(
                        chunk,
                        padding=True,
                        truncation=True,
                        max_length=max_length,
                        return_tensors="pt",
                    )
                    input_ids = encoded["input_ids"].to(target_device)
                    attention_mask = encoded["attention_mask"].to(target_device)
                    emb = self.forward(
                        input_ids=input_ids,
                        attention_mask=attention_mask,
                        normalize_output=True,
                        truncate_dim=truncate_dim,
                    )
                    batches.append(emb.detach().to(device="cpu", dtype=torch.float32))
        finally:
            if was_training:
                self.train()

        return torch.cat(batches, dim=0)

    def inspect_tokens(
        self,
        text: str,
        tokenizer: Any,
        mode: str = "raw",
        max_length: int = 256,
        device: torch.device | None = None,
    ) -> dict[str, Any]:
        """Return token-level representations, mask, and pooled vector for UI inspection."""
        formatted = self.format_texts([text], mode=mode)[0]
        target_device = device or next(self.parameters()).device
        was_training = self.training
        self.eval()

        try:
            with torch.no_grad():
                encoded = tokenizer(
                    [formatted],
                    padding=True,
                    truncation=True,
                    max_length=max_length,
                    return_tensors="pt",
                )
                input_ids = encoded["input_ids"].to(target_device)
                attention_mask = encoded["attention_mask"].to(target_device)
                outputs = self.backbone(input_ids=input_ids, attention_mask=attention_mask)
                hidden = outputs.last_hidden_state
                pooled = self.pooling(hidden, attention_mask)
                normalized = self.normalize(pooled)

                ids_list = input_ids[0].detach().cpu().tolist()
                mask_list = attention_mask[0].detach().cpu().tolist()
                tokens = tokenizer.convert_ids_to_tokens(ids_list)
                token_norms = (
                    torch.linalg.vector_norm(hidden[0].to(dtype=torch.float32), dim=-1)
                    .detach()
                    .cpu()
                    .tolist()
                )
                embedding_vec = normalized[0].to(dtype=torch.float32).detach().cpu().tolist()
        finally:
            if was_training:
                self.train()

        return {
            "formatted_text": formatted,
            "tokens": tokens,
            "input_ids": ids_list,
            "attention_mask": mask_list,
            "token_norms": [round(float(x), 4) for x in token_norms],
            "embedding": embedding_vec,
        }

    def save_artifact(
        self,
        save_dir: str | Path,
        tokenizer: Any | None = None,
        extra_metadata: dict[str, Any] | None = None,
    ) -> Path:
        """Save backbone weights, optional tokenizer, and manifest.json contract."""
        target = Path(save_dir)
        target.mkdir(parents=True, exist_ok=True)

        self.backbone.save_pretrained(str(target), safe_serialization=True)
        if tokenizer is not None:
            tokenizer.save_pretrained(str(target))

        manifest: dict[str, Any] = {
            "backbone_name": self.backbone_name,
            "hidden_size": self.hidden_size,
            "query_prefix": self.query_prefix,
            "passage_prefix": self.passage_prefix,
            "matryoshka_dims": self.matryoshka_dims,
            "pooling": "attention_masked_mean",
            "normalize": "l2",
        }
        if extra_metadata:
            manifest.update(extra_metadata)

        (target / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        return target
