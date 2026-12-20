# Run Summary Report: `20261217_070649_phase2_verify`

- **Stage:** `phase2_verify`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:06:49.337122+00:00`
- **Ended (UTC):** `2026-12-17T07:06:51.353691+00:00`
- **Duration:** `2.017s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `mps` (Apple Silicon MPS (arm64)) |
| Python / PyTorch | `3.11.15` / `2.15.0` |
| Transformers | `5.27.1` |
| System RAM | `16.0 GB` |
| Peak Process RSS | `537.44 MB` |
| Peak Accelerator Memory | `1.52 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `padding_max_abs_error` | `0.0` |
| `unit_norm_max_deviation` | `6e-08` |
| `initial_loss` | `2.55892` |
| `final_loss` | `0.03803` |
| `final_in_batch_accuracy` | `1.0` |

## Phase 2 Verification Summary

- `AttentionMaskedMeanPooling` ignores padding tokens completely (`max_abs_error=0.00e+00`).
- `L2Normalization` places all embeddings on the unit hypersphere (`max_norm_deviation=5.96e-08`).
- `InfoNCELoss` + `MatryoshkaLoss` backpropagated cleanly through `ModernBERTEmbedder`: loss dropped from `2.55892` to `0.03803` across 5 steps.

## Config Snapshot

```yaml
stage: phase2_verify
backbone: tiny-modernbert (offline verification)
hidden_size: 64
num_hidden_layers: 2
num_attention_heads: 4
matryoshka_dims:
- 64
- 32
- 16
temperature: 0.05
steps: 5
lr: 0.001
```
