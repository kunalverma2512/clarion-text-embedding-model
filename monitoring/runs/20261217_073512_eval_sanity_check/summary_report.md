# Run Summary Report: `20261217_073512_eval_sanity_check`

- **Stage:** `eval_sanity_check`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T07:35:12.163338+00:00`
- **Ended (UTC):** `2026-12-17T07:36:40.035713+00:00`
- **Duration:** `87.872s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `mps` (Apple Silicon MPS (arm64)) |
| Python / PyTorch | `3.11.15` / `2.15.0` |
| Transformers | `5.27.1` |
| System RAM | `16.0 GB` |
| Peak Process RSS | `761.0 MB` |
| Peak Accelerator Memory | `568.88 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `sts_spearman_768` | `0.660196` |
| `anisotropy_768` | `0.524437` |
| `alignment_768` | `0.193678` |
| `uniformity_768` | `-1.831372` |
| `recall@1_768` | `0.145` |
| `recall@5_768` | `0.502222` |
| `recall@10_768` | `0.71` |
| `mrr@10_768` | `0.310906` |
| `ndcg@10_768` | `0.401022` |

## sanity_check Across Matryoshka Dimensions

| Dim | STS Spearman | Anisotropy | Alignment | Uniformity | Recall@1 | Recall@5 | Recall@10 | MRR@10 | NDCG@10 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `768` | `0.6602` | `0.5244` | `0.1937` | `-1.8314` | `0.1450` | `0.5022` | `0.7100` | `0.3109` | `0.4010` |
| `512` | `0.6592` | `0.5642` | `0.1752` | `-1.6807` | `0.1517` | `0.5006` | `0.7033` | `0.3145` | `0.4002` |
| `256` | `0.6531` | `0.6422` | `0.1385` | `-1.3841` | `0.1444` | `0.4489` | `0.6428` | `0.2970` | `0.3737` |
| `128` | `0.6415` | `0.6178` | `0.1685` | `-1.4662` | `0.1350` | `0.4567` | `0.6278` | `0.2856` | `0.3614` |
| `64` | `0.6100` | `0.5216` | `0.2392` | `-1.7841` | `0.1150` | `0.4322` | `0.6200` | `0.2696` | `0.3498` |

## Before vs. After Training Comparison (768d)

| Metric (768d) | Raw Baseline | sanity_check | Delta |
| :--- | :--- | :--- | :--- |
| STS Spearman (higher=better) | `0.4255` | `0.6602` | `+0.2347` |
| Anisotropy (lower=better) | `0.9209` | `0.5244` | `-0.3964` |
| Alignment (lower=better) | `0.0409` | `0.1937` | `+0.1528` |
| Uniformity (lower=better) | `-0.3145` | `-1.8314` | `-1.5169` |
| Recall@1 | `0.0267` | `0.1450` | `+0.1183` |
| Recall@5 | `0.1100` | `0.5022` | `+0.3922` |
| Recall@10 | `0.1650` | `0.7100` | `+0.5450` |
| MRR@10 | `0.0694` | `0.3109` | `+0.2415` |
| NDCG@10 | `0.0877` | `0.4010` | `+0.3134` |

## Showcase Pairs: Before vs. After

| Category | Text A | Text B | Raw Cosine | sanity_check Cosine | Delta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `paraphrase` | How can I boil pasta so it does not stick together? | Cook pasta in plenty of boiling salted water and stir during the first minute. | `0.9246` | `0.8030` | `-0.1216` |
| `paraphrase` | Why do central banks increase interest rates? | Raising borrowing costs helps slow down inflation and cool an overheating economy. | `0.9347` | `0.7582` | `-0.1765` |
| `paraphrase` | How do vaccines protect the human body? | Immunizations prepare the immune system to fight off specific germs before infection. | `0.9469` | `0.8410` | `-0.1059` |
| `paraphrase` | What makes binary search so fast on sorted lists? | Eliminating half of the remaining sorted elements each step yields O(log n) lookup. | `0.9300` | `0.6760` | `-0.2540` |
| `hard_negative` | How do I boil pasta properly on a stove? | Rinse white rice thoroughly before simmering it covered on a stove. | `0.9488` | `0.8433` | `-0.1055` |
| `hard_negative` | Antibiotics are effective against bacterial infections. | Antibiotics do not work against viral illnesses like the common cold. | `0.9446` | `0.9040` | `-0.0406` |
| `hard_negative` | The dog chased the cat across the quiet park. | The cat chased the dog across the quiet park. | `0.9995` | `0.9916` | `-0.0079` |
| `hard_negative` | Stock prices surged after the company beat earnings expectations. | Stock prices plunged after the company missed earnings expectations. | `0.9945` | `0.9798` | `-0.0147` |
| `unrelated` | I love eating hot chocolate cake after dinner. | The central bank announced a quarterly monetary policy update. | `0.8922` | `0.4010` | `-0.4912` |
| `unrelated` | Saturn's rings are made mostly of ice and dust. | Hash tables offer constant average lookup complexity. | `0.8984` | `0.4316` | `-0.4668` |
| `unrelated` | Wetlands buffer coastal cities against severe storm surges. | Cricket bowlers adjust seam angle to move the ball in the air. | `0.8938` | `0.3819` | `-0.5119` |
| `unrelated` | The Rosetta Stone unlocked Egyptian hieroglyphs. | Searing meat in a hot skillet triggers the Maillard reaction. | `0.8939` | `0.3942` | `-0.4997` |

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
model_dir: /Users/kunalverma/Developer/AI-Projects/TEX-EMBEDDING-MODEL/artifacts/models/sanity_check
label: sanity_check
```
