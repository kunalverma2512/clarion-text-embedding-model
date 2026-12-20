# Run Summary Report: `20261217_075237_prepare_data_full`

- **Stage:** `prepare_data_full`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:52:37.840648+00:00`
- **Ended (UTC):** `2026-12-17T07:53:43.897020+00:00`
- **Duration:** `66.056s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `cpu` (x86_64) |
| Python / PyTorch | `3.13.18` / `2.14.1+cu130` |
| Transformers | `5.24.1` |
| System RAM | `167.05 GB` |
| Peak Process RSS | `1619.95 MB` |
| Peak Accelerator Memory | `0.0 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `mode` | `full` |
| `train_count` | `125000` |
| `train_allnli` | `50000` |
| `train_msmarco` | `75000` |
| `val_count` | `2000` |
| `eval_stsb_test` | `1379` |
| `eval_retrieval_queries` | `300` |
| `eval_retrieval_corpus` | `3000` |

## Sample Triplets (Including BM25 Hard Negative)

### MS MARCO + BM25 Hard Negative Example
- **Query:** `temperature celsius to fahrenheit`
- **Positive:** `the fahrenheit and celsius scales begin at a different number where 0 celsius is freezing that equivalent temperature in fahrenheit is 32 in addition to starting at a different temperature the two scales rise at differen`
- **BM25 Hard Negative:** `how to convert celsius to fahrenheit 0 degrees celsius is equal to 32 degrees fahrenheit 0 c 32 f the temperature t in degrees fahrenheit f is equal to the temperature t in degrees celsius c times 9 5 plus 32 t f t c 9 5`

### AllNLI Logic Example
- **Anchor:** `The man is outside.`
- **Positive (Entailment):** `A man in a baseball cap cleans out a blue colored pit outside where colorful Christmas lights hang above him.`
- **Hard Negative (Contradiction):** `With a roll of toilet paper in reach a male is asleep at his desk.`

## Config Snapshot

```yaml
mode: full
seed: 42
force: false
artifacts_data_dir: /content/TEX-EMBEDDING-MODEL/artifacts/data
```
