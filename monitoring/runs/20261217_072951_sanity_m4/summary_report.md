# Run Summary Report: `20261217_072951_sanity_m4`

- **Stage:** `sanity_m4`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:29:51.597450+00:00`
- **Ended (UTC):** `2026-12-17T07:35:00.403521+00:00`
- **Duration:** `308.806s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `mps` (Apple Silicon MPS (arm64)) |
| Python / PyTorch | `3.11.15` / `2.15.0` |
| Transformers | `5.27.1` |
| System RAM | `16.0 GB` |
| Peak Process RSS | `665.14 MB` |
| Peak Accelerator Memory | `2345.0 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `global_step` | `250` |
| `initial_train_loss` | `2.5867` |
| `final_train_loss` | `0.80002` |
| `best_val_loss` | `0.79511` |
| `final_in_batch_accuracy` | `0.625` |

## Epoch Training & Validation Progression

| Epoch | Train Avg Loss | Val Loss | Val Accuracy |
| :--- | :--- | :--- | :--- |
| `1` | `0.98577` | `0.79511` | `0.675` |

## Config Snapshot

```yaml
run_name: sanity_m4
backbone: answerdotai/ModernBERT-base
query_prefix: 'query: '
passage_prefix: 'passage: '
max_length: 128
matryoshka_dims:
- 768
- 512
- 256
- 128
- 64
temperature: 0.05
batch_size: 8
grad_cache: false
epochs: 1
learning_rate: 2.0e-05
warmup_ratio: 0.1
weight_decay: 0.01
max_grad_norm: 1.0
precision: fp32
seed: 42
data_dir: artifacts/data/sanity
output_dir: artifacts/models/sanity_check
log_every_steps: 10
```
