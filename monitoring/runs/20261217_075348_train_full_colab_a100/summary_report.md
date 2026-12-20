# Run Summary Report: `20261217_075348_train_full_colab_a100`

- **Stage:** `train_full_colab_a100`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:53:48.407099+00:00`
- **Ended (UTC):** `2026-12-17T08:32:55.927095+00:00`
- **Duration:** `2347.52s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `cuda` (NVIDIA A100-SXM4-80GB) |
| Python / PyTorch | `3.13.18` / `2.14.1+cu130` |
| Transformers | `5.24.1` |
| System RAM | `167.05 GB` |
| Peak Process RSS | `2235.14 MB` |
| Peak Accelerator Memory | `2352.04 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `global_step` | `1952` |
| `initial_train_loss` | `5.35901` |
| `final_train_loss` | `0.77744` |
| `best_val_loss` | `0.55633` |
| `final_in_batch_accuracy` | `0.6719` |

## Epoch Training & Validation Progression

| Epoch | Train Avg Loss | Val Loss | Val Accuracy |
| :--- | :--- | :--- | :--- |
| `1` | `1.30395` | `0.55633` | `0.814` |
| `2` | `0.66561` | `0.55843` | `0.813` |

## Config Snapshot

```yaml
run_name: train_full_colab_a100
backbone: answerdotai/ModernBERT-base
query_prefix: 'query: '
passage_prefix: 'passage: '
max_length: 256
matryoshka_dims:
- 768
- 512
- 256
- 128
- 64
temperature: 0.05
batch_size: 128
grad_cache: true
grad_cache_chunk_size: 32
epochs: 2
learning_rate: 2.0e-05
warmup_ratio: 0.1
weight_decay: 0.01
max_grad_norm: 1.0
precision: bf16
seed: 42
data_dir: artifacts/data/full
output_dir: artifacts/models/v1_trained
log_every_steps: 25
```
