# Run Summary Report: `20261217_075229_env_check`

- **Stage:** `env_check`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:52:29.543073+00:00`
- **Ended (UTC):** `2026-12-17T07:52:30.122925+00:00`
- **Duration:** `0.58s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `cuda` (NVIDIA A100-SXM4-80GB) |
| Python / PyTorch | `3.13.18` / `2.14.1+cu130` |
| Transformers | `5.24.1` |
| System RAM | `167.05 GB` |
| Peak Process RSS | `1073.93 MB` |
| Peak Accelerator Memory | `11.12 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `device_type` | `cuda` |
| `transformers_version` | `5.24.1` |
| `modernbert_import_ok` | `True` |
| `matmul_time_ms` | `474.899` |
| `output_shape` | `(128, 768)` |

## Verification Checks

- Python 3.11 `.venv` active and `embedlab` editable package imported cleanly.
- `ModernBertModel` imported from `transformers==5.24.1` (weights not yet downloaded).
- Matrix multiplication test `(128, 768) @ (768, 768)` succeeded on `cuda` in `474.899 ms`.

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
