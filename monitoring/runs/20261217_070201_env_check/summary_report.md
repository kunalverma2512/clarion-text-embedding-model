# Run Summary Report: `20261217_070201_env_check`

- **Stage:** `env_check`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:02:01.657233+00:00`
- **Ended (UTC):** `2026-12-17T07:02:01.908492+00:00`
- **Duration:** `0.251s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `mps` (Apple Silicon MPS (arm64)) |
| Python / PyTorch | `3.11.15` / `2.15.0` |
| Transformers | `5.27.1` |
| System RAM | `16.0 GB` |
| Peak Process RSS | `490.31 MB` |
| Peak Accelerator Memory | `3.0 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `device_type` | `mps` |
| `transformers_version` | `5.27.1` |
| `modernbert_import_ok` | `True` |
| `matmul_time_ms` | `246.63` |
| `output_shape` | `(128, 768)` |

## Verification Checks

- Python 3.11 `.venv` active and `embedlab` editable package imported cleanly.
- `ModernBertModel` imported from `transformers==5.27.1` (weights not yet downloaded).
- Matrix multiplication test `(128, 768) @ (768, 768)` succeeded on `mps` in `246.63 ms`.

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
