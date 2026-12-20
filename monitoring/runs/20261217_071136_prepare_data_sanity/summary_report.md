# Run Summary Report: `20261217_071136_prepare_data_sanity`

- **Stage:** `prepare_data_sanity`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:11:36.852519+00:00`
- **Ended (UTC):** `2026-12-17T07:12:26.426392+00:00`
- **Duration:** `49.574s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `cpu` (arm) |
| Python / PyTorch | `3.11.15` / `2.15.0` |
| Transformers | `5.27.1` |
| System RAM | `16.0 GB` |
| Peak Process RSS | `636.39 MB` |
| Peak Accelerator Memory | `0.0 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `mode` | `sanity` |
| `train_count` | `2000` |
| `train_allnli` | `1000` |
| `train_msmarco` | `1000` |
| `val_count` | `400` |
| `eval_stsb_test` | `1379` |
| `eval_retrieval_queries` | `300` |
| `eval_retrieval_corpus` | `3000` |

## Sample Triplets (Including BM25 Hard Negative)

### MS MARCO + BM25 Hard Negative Example
- **Query:** `how do humans affect rabbits`
- **Positive:** `Fur mites, or walking dandruff, affect mainly rabbits, but also guinea pigs, hedgehogs, rodents, cats, and dogs. Although an uncommon host for the mite, these mites can also be transmitted to humans.`
- **BM25 Hard Negative:** `What is tularemia? Tularemia, a disease that can affect both animals and humans, is caused by a bacterium, Francisella tularemsis. Although many wild animals are infected, (hares, rabbits, muskrats, beavers) some domesti`

### AllNLI Logic Example
- **Anchor:** `The people are sleeping.`
- **Positive (Entailment):** `A father and his son cuddle while sleeping.`
- **Hard Negative (Contradiction):** `People eating around a table.`

## Config Snapshot

```yaml
mode: sanity
seed: 42
force: false
artifacts_data_dir: /Users/kunalverma/Developer/AI-Projects/TEX-EMBEDDING-MODEL/artifacts/data
```
