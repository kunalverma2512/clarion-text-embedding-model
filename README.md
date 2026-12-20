# Clarion-E1 — ModernBERT Matryoshka Text Embeddings

An Era 5 ModernBERT Matryoshka text embedding model and interactive research lab built from first principles in pure PyTorch — without black-box `SentenceTransformers` training wrappers.

## Verified Benchmarks (`v1_trained` vs. Raw Baseline)

Evaluated identically on unseen **STS-Benchmark test (1,379 pairs)** and an unseen **300-query / 3,000-passage MS MARCO retrieval benchmark**:

| Metric (768d) | Direction | Raw ModernBERT | Clarion-E1 (`768d`) | Clarion-E1 (`64d`, 12x smaller) |
| :--- | :--- | :---: | :---: | :---: |
| **STS-B Spearman** | Higher | `0.4255` | **`0.7718`** | `0.7447` |
| **Anisotropy** | Lower | `0.9209` | **`0.2619`** | `0.1965` |
| **Recall@10** | Higher | `16.5%` | **`94.4%`** | `90.1%` |
| **MRR@10** | Higher | `0.0694` | **`0.4935`** | `0.4684` |
| **NDCG@10** | Higher | `0.0877` | **`0.5979`** | `0.5682` |

## Architecture & Training Recipe

- **Backbone:** `answerdotai/ModernBERT-base` (149M params, 22 layers, RoPE, GeGLU) with the Masked-LM head removed and asymmetric `"query: "` / `"passage: "` prefix routing.
- **Embedding Head:** Hand-coded `AttentionMaskedMeanPooling` (zeroing padding tokens) + `L2Normalization` onto the unit hypersphere.
- **Data:** 125,000 curated triplets (`50k` AllNLI + `75k` MS MARCO) using BM25 hard-negative mining and a Jaccard `< 0.70` false-negative filter.
- **Objective & Memory:** Temperature-scaled InfoNCE (`tau = 0.05`) wrapped in Matryoshka Representation Learning (`[768, 512, 256, 128, 64]`), trained with exact two-pass `GradCache` (`batch_size = 128`, `chunk_size = 32`, `2.35 GB` peak VRAM on NVIDIA A100 over 2 epochs / 1,952 steps).

## Repository Structure

- `ml/` — Pure PyTorch `embedlab` package (model, losses, BM25 miner, GradCache trainer, evaluation, Colab notebook, configs, and 23 unit tests).
- `backend/` — FastAPI `/api/v1` serving layer with lazy MPS/CPU loading, 2D PCA/SVD projection, and `LIVE_INFERENCE_ENABLED` Showcase Mode toggle.
- `frontend/` — Pure-JavaScript React 19 + Vite + Tailwind CSS v4 + Meta Astryx web app (Live Lab, 9-chapter Theory Handbook, Benchmarks, 2D Vector Space, and Run Monitor).
- `artifacts/` — Saved manifests, evaluation JSONs, and 2D showcase snapshots (`baseline_raw`, `v1_trained`). Full 568 MB `model.safetensors` weights are excluded (gitignored) and reproducible via `ml/notebooks/colab_train.ipynb`.
- `monitoring/` — Chronological `ledger.jsonl` and per-run `summary_report.md`, `metrics.jsonl`, telemetry, and config snapshots across all 10 runs.

## Quick Start

```bash
# 1. Setup environment & run verified test suites
make venv && make install-ml && make install-backend
make test-ml && make test-backend

# 2. Run locally (Terminal 1: FastAPI backend, Terminal 2: React UI)
make api
make ui
```

Set `LIVE_INFERENCE_ENABLED=false` when deploying the backend on `$0` low-RAM cloud instances to serve Benchmarks, 2D Vector Space, Docs, and archived Run Logs in Showcase Mode.
