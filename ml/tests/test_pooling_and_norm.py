"""Unit tests for AttentionMaskedMeanPooling, L2Normalization, and ModernBERTEmbedder."""

from __future__ import annotations

import json

import pytest
import torch
from transformers import ModernBertConfig, ModernBertModel

from embedlab.model import (
    AttentionMaskedMeanPooling,
    L2Normalization,
    ModernBERTEmbedder,
    slice_and_normalize,
)


def _tiny_modernbert_config() -> ModernBertConfig:
    return ModernBertConfig(
        vocab_size=256,
        hidden_size=64,
        num_hidden_layers=2,
        num_attention_heads=4,
        intermediate_size=128,
        pad_token_id=0,
        bos_token_id=1,
        eos_token_id=2,
        cls_token_id=1,
        sep_token_id=2,
    )


def test_attention_masked_mean_pooling_ignores_padding() -> None:
    pooling = AttentionMaskedMeanPooling()
    real_tokens = torch.tensor(
        [
            [
                [1.0, 2.0, 3.0, 4.0],
                [5.0, 6.0, 7.0, 8.0],
                [0.0, -2.0, 2.0, 0.0],
            ]
        ],
        dtype=torch.float32,
    )
    real_mask = torch.ones((1, 3), dtype=torch.long)

    # Append 10 huge garbage vectors marked as padding (mask == 0).
    garbage_padding = torch.full((1, 10, 4), 1e4, dtype=torch.float32)
    padded_tokens = torch.cat([real_tokens, garbage_padding], dim=1)
    padded_mask = torch.cat([real_mask, torch.zeros((1, 10), dtype=torch.long)], dim=1)

    unpadded_out = pooling(real_tokens, real_mask)
    padded_out = pooling(padded_tokens, padded_mask)

    assert unpadded_out.shape == (1, 4)
    assert torch.allclose(unpadded_out, padded_out, atol=1e-5)


def test_attention_masked_mean_pooling_exact_values() -> None:
    pooling = AttentionMaskedMeanPooling()
    tokens = torch.tensor(
        [
            [[2.0, 4.0], [4.0, 6.0], [99.0, 99.0]],
            [[1.0, 3.0], [3.0, 5.0], [5.0, 7.0]],
        ],
        dtype=torch.float32,
    )
    mask = torch.tensor([[1, 1, 0], [1, 1, 1]], dtype=torch.long)

    out = pooling(tokens, mask)
    expected = torch.tensor([[3.0, 5.0], [3.0, 5.0]], dtype=torch.float32)
    assert torch.allclose(out, expected, atol=1e-6)


def test_l2_normalization_unit_norm_and_zero_safety() -> None:
    norm_layer = L2Normalization()
    vec = torch.tensor([[3.0, 4.0, 0.0], [0.0, 0.0, 0.0]], dtype=torch.float32)
    out = norm_layer(vec)

    assert torch.isfinite(out).all()
    assert torch.allclose(torch.linalg.vector_norm(out[0]), torch.tensor(1.0), atol=1e-6)
    assert torch.allclose(out[0], torch.tensor([0.6, 0.8, 0.0]), atol=1e-6)
    assert torch.allclose(out[1], torch.zeros(3), atol=1e-6)


def test_matryoshka_slice_and_normalize() -> None:
    x = torch.randn(4, 64)
    for dim in (64, 32, 16):
        sliced = slice_and_normalize(x, dim=dim)
        assert sliced.shape == (4, dim)
        norms = torch.linalg.vector_norm(sliced, dim=-1)
        assert torch.allclose(norms, torch.ones(4), atol=1e-5)

    with pytest.raises(ValueError, match="outside valid range"):
        slice_and_normalize(x, dim=128)


def test_modernbert_embedder_forward_prefixes_and_save_reload(tmp_path) -> None:
    torch.manual_seed(42)
    backbone = ModernBertModel(_tiny_modernbert_config())
    embedder = ModernBERTEmbedder.from_backbone(
        backbone=backbone,
        backbone_name="tiny-modernbert",
        matryoshka_dims=[64, 32, 16],
    )
    embedder.eval()

    formatted_q = embedder.format_texts(["what is attention?", "query: already prefixed"], mode="query")
    assert formatted_q == ["query: what is attention?", "query: already prefixed"]

    formatted_p = embedder.format_texts(["attention pools tokens."], mode="passage")
    assert formatted_p == ["passage: attention pools tokens."]

    input_ids = torch.tensor([[1, 15, 22, 2, 0, 0], [1, 44, 91, 18, 2, 0]], dtype=torch.long)
    attention_mask = torch.tensor([[1, 1, 1, 1, 0, 0], [1, 1, 1, 1, 1, 0]], dtype=torch.long)

    with torch.no_grad():
        emb_full = embedder(input_ids, attention_mask)
        emb_32 = embedder(input_ids, attention_mask, truncate_dim=32)

    assert emb_full.shape == (2, 64)
    assert emb_32.shape == (2, 32)
    assert torch.allclose(torch.linalg.vector_norm(emb_full, dim=-1), torch.ones(2), atol=1e-5)
    assert torch.allclose(torch.linalg.vector_norm(emb_32, dim=-1), torch.ones(2), atol=1e-5)

    save_dir = embedder.save_artifact(tmp_path / "tiny_ckpt", extra_metadata={"stage": "unit_test"})
    manifest = json.loads((save_dir / "manifest.json").read_text(encoding="utf-8"))
    assert manifest["backbone_name"] == "tiny-modernbert"
    assert manifest["matryoshka_dims"] == [64, 32, 16]
    assert manifest["pooling"] == "attention_masked_mean"

    reloaded = ModernBERTEmbedder.from_pretrained(save_dir)
    reloaded.eval()
    with torch.no_grad():
        reloaded_emb = reloaded(input_ids, attention_mask)
    assert torch.allclose(emb_full, reloaded_emb, atol=1e-6)
