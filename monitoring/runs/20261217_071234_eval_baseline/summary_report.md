# Run Summary Report: `20261217_071234_eval_baseline`

- **Stage:** `eval_baseline`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:12:34.063751+00:00`
- **Ended (UTC):** `2026-12-17T07:14:25.483022+00:00`
- **Duration:** `111.419s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `mps` (Apple Silicon MPS (arm64)) |
| Python / PyTorch | `3.11.15` / `2.15.0` |
| Transformers | `5.27.1` |
| System RAM | `16.0 GB` |
| Peak Process RSS | `535.67 MB` |
| Peak Accelerator Memory | `568.88 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `sts_spearman_768` | `0.425538` |
| `anisotropy_768` | `0.920874` |
| `alignment_768` | `0.040851` |
| `uniformity_768` | `-0.31452` |
| `recall@1_768` | `0.026667` |
| `recall@5_768` | `0.11` |
| `recall@10_768` | `0.165` |
| `mrr@10_768` | `0.069427` |
| `ndcg@10_768` | `0.08767` |

## Raw ModernBERT-base (Before Training) Across Dimensions

| Dim | STS Spearman | Anisotropy | Alignment | Uniformity | Recall@1 | Recall@5 | Recall@10 | MRR@10 | NDCG@10 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `768` | `0.4255` | `0.9209` | `0.0409` | `-0.3145` | `0.0267` | `0.1100` | `0.1650` | `0.0694` | `0.0877` |
| `512` | `0.4103` | `0.9422` | `0.0302` | `-0.2304` | `0.0267` | `0.0817` | `0.1111` | `0.0549` | `0.0641` |
| `256` | `0.3811` | `0.9674` | `0.0176` | `-0.1301` | `0.0217` | `0.0533` | `0.0844` | `0.0397` | `0.0481` |
| `128` | `0.4023` | `0.9692` | `0.0173` | `-0.1233` | `0.0300` | `0.0994` | `0.1578` | `0.0697` | `0.0867` |
| `64` | `0.4818` | `0.6460` | `0.2027` | `-1.3498` | `0.0133` | `0.0417` | `0.0667` | `0.0332` | `0.0378` |

## Curated Showcase Pair Scores (Before Training)

| Category | Text A | Text B | Raw Cosine |
| :--- | :--- | :--- | :--- |
| `paraphrase` | How can I boil pasta so it does not stick together? | Cook pasta in plenty of boiling salted water and stir during the first minute. | `0.9246` |
| `paraphrase` | Why do central banks increase interest rates? | Raising borrowing costs helps slow down inflation and cool an overheating economy. | `0.9347` |
| `paraphrase` | How do vaccines protect the human body? | Immunizations prepare the immune system to fight off specific germs before infection. | `0.9469` |
| `paraphrase` | What makes binary search so fast on sorted lists? | Eliminating half of the remaining sorted elements each step yields O(log n) lookup. | `0.9300` |
| `hard_negative` | How do I boil pasta properly on a stove? | Rinse white rice thoroughly before simmering it covered on a stove. | `0.9488` |
| `hard_negative` | Antibiotics are effective against bacterial infections. | Antibiotics do not work against viral illnesses like the common cold. | `0.9446` |
| `hard_negative` | The dog chased the cat across the quiet park. | The cat chased the dog across the quiet park. | `0.9995` |
| `hard_negative` | Stock prices surged after the company beat earnings expectations. | Stock prices plunged after the company missed earnings expectations. | `0.9945` |
| `unrelated` | I love eating hot chocolate cake after dinner. | The central bank announced a quarterly monetary policy update. | `0.8922` |
| `unrelated` | Saturn's rings are made mostly of ice and dust. | Hash tables offer constant average lookup complexity. | `0.8984` |
| `unrelated` | Wetlands buffer coastal cities against severe storm surges. | Cricket bowlers adjust seam angle to move the ball in the air. | `0.8938` |
| `unrelated` | The Rosetta Stone unlocked Egyptian hieroglyphs. | Searing meat in a hot skillet triggers the Maillard reaction. | `0.8939` |

## Config Snapshot

```yaml
backbone: answerdotai/ModernBERT-base
query_prefix: 'query: '
passage_prefix: 'passage: '
max_length: 256
batch_size: 32
matryoshka_dims:
- 768
- 512
- 256
- 128
- 64
retrieval_ks:
- 1
- 5
- 10
eval_data_dir: artifacts/data/eval
```
