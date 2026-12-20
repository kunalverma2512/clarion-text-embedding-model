"""Core Era 5 text embedding architecture components."""

from embedlab.model.embedder import ModernBERTEmbedder
from embedlab.model.normalize import L2Normalization, slice_and_normalize
from embedlab.model.pooling import AttentionMaskedMeanPooling

__all__ = [
    "AttentionMaskedMeanPooling",
    "L2Normalization",
    "ModernBERTEmbedder",
    "slice_and_normalize",
]
