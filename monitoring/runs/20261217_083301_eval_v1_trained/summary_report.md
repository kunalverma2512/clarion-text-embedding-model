# Run Summary Report: `20261217_083301_eval_v1_trained`

- **Stage:** `eval_v1_trained`
- **Status:** `completed`
- **Started (UTC):** `2026-12-17T08:33:01.609314+00:00`
- **Ended (UTC):** `2026-12-17T08:33:15.603725+00:00`
- **Duration:** `13.994s`

## System Telemetry

| Field | Value |
| :--- | :--- |
| Device | `cuda` (NVIDIA A100-SXM4-80GB) |
| Python / PyTorch | `3.13.18` / `2.14.1+cu130` |
| Transformers | `5.24.1` |
| System RAM | `167.05 GB` |
| Peak Process RSS | `1540.73 MB` |
| Peak Accelerator Memory | `596.26 MB` |

## Key Metrics

| Metric | Value |
| :--- | :--- |
| `sts_spearman_768` | `0.771761` |
| `anisotropy_768` | `0.261924` |
| `alignment_768` | `0.231245` |
| `uniformity_768` | `-2.85594` |
| `recall@1_768` | `0.267778` |
| `recall@5_768` | `0.763889` |
| `recall@10_768` | `0.943889` |
| `mrr@10_768` | `0.493503` |
| `ndcg@10_768` | `0.597935` |

## v1_trained Across Matryoshka Dimensions

| Dim | STS Spearman | Anisotropy | Alignment | Uniformity | Recall@1 | Recall@5 | Recall@10 | MRR@10 | NDCG@10 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `768` | `0.7718` | `0.2619` | `0.2312` | `-2.8559` | `0.2678` | `0.7639` | `0.9439` | `0.4935` | `0.5979` |
| `512` | `0.7698` | `0.2311` | `0.2347` | `-2.9616` | `0.2711` | `0.7656` | `0.9472` | `0.4957` | `0.5999` |
| `256` | `0.7593` | `0.2095` | `0.2342` | `-3.0206` | `0.2661` | `0.7561` | `0.9339` | `0.4892` | `0.5925` |
| `128` | `0.7540` | `0.2075` | `0.2470` | `-2.9953` | `0.2511` | `0.7661` | `0.9306` | `0.4804` | `0.5860` |
| `64` | `0.7447` | `0.1965` | `0.2438` | `-2.9917` | `0.2461` | `0.7367` | `0.9006` | `0.4684` | `0.5682` |

## Before vs. After Training Comparison (768d)

| Metric (768d) | Raw Baseline | v1_trained | Delta |
| :--- | :--- | :--- | :--- |
| STS Spearman (higher=better) | `0.4255` | `0.7718` | `+0.3462` |
| Anisotropy (lower=better) | `0.9209` | `0.2619` | `-0.6589` |
| Alignment (lower=better) | `0.0409` | `0.2312` | `+0.1904` |
| Uniformity (lower=better) | `-0.3145` | `-2.8559` | `-2.5414` |
| Recall@1 | `0.0267` | `0.2678` | `+0.2411` |
| Recall@5 | `0.1100` | `0.7639` | `+0.6539` |
| Recall@10 | `0.1650` | `0.9439` | `+0.7789` |
| MRR@10 | `0.0694` | `0.4935` | `+0.4241` |
| NDCG@10 | `0.0877` | `0.5979` | `+0.5103` |

## Showcase Pairs: Before vs. After

| Category | Text A | Text B | Raw Cosine | v1_trained Cosine | Delta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `paraphrase` | How can I boil pasta so it does not stick together? | Cook pasta in plenty of boiling salted water and stir during the first minute. | `0.9246` | `0.7847` | `-0.1399` |
| `paraphrase` | Why do central banks increase interest rates? | Raising borrowing costs helps slow down inflation and cool an overheating economy. | `0.9347` | `0.6540` | `-0.2807` |
| `paraphrase` | How do vaccines protect the human body? | Immunizations prepare the immune system to fight off specific germs before infection. | `0.9469` | `0.7169` | `-0.2300` |
| `paraphrase` | What makes binary search so fast on sorted lists? | Eliminating half of the remaining sorted elements each step yields O(log n) lookup. | `0.9300` | `0.6200` | `-0.3100` |
| `hard_negative` | How do I boil pasta properly on a stove? | Rinse white rice thoroughly before simmering it covered on a stove. | `0.9488` | `0.6799` | `-0.2689` |
| `hard_negative` | Antibiotics are effective against bacterial infections. | Antibiotics do not work against viral illnesses like the common cold. | `0.9446` | `0.8207` | `-0.1239` |
| `hard_negative` | The dog chased the cat across the quiet park. | The cat chased the dog across the quiet park. | `0.9995` | `0.9877` | `-0.0118` |
| `hard_negative` | Stock prices surged after the company beat earnings expectations. | Stock prices plunged after the company missed earnings expectations. | `0.9945` | `0.8701` | `-0.1244` |
| `unrelated` | I love eating hot chocolate cake after dinner. | The central bank announced a quarterly monetary policy update. | `0.8922` | `0.2112` | `-0.6810` |
| `unrelated` | Saturn's rings are made mostly of ice and dust. | Hash tables offer constant average lookup complexity. | `0.8984` | `0.1566` | `-0.7418` |
| `unrelated` | Wetlands buffer coastal cities against severe storm surges. | Cricket bowlers adjust seam angle to move the ball in the air. | `0.8938` | `0.1742` | `-0.7196` |
| `unrelated` | The Rosetta Stone unlocked Egyptian hieroglyphs. | Searing meat in a hot skillet triggers the Maillard reaction. | `0.8939` | `0.3069` | `-0.5870` |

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
model_dir: /content/TEX-EMBEDDING-MODEL/artifacts/models/v1_trained
label: v1_trained
```
