"""Evaluate a trained embedding checkpoint and generate Before vs. After comparison report."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import torch
import torch.nn.functional as F
from transformers import AutoTokenizer
import yaml

from embedlab.data import read_jsonl
from embedlab.evaluation import evaluate_matryoshka_suite
from embedlab.model import ModernBERTEmbedder
from embedlab.utils import RunMonitor, resolve_device, set_seed


def find_repo_root(start: Path) -> Path:
    for parent in [start, *start.parents]:
        if (parent / "ml" / "configs").is_dir() and (parent / "monitoring").is_dir():
            return parent
    raise RuntimeError(f"Could not locate repository root from {start}")


def _compute_showcase_snapshot(
    embedder: ModernBERTEmbedder,
    tokenizer,
    eval_dir: Path,
    batch_size: int,
    max_length: int,
    device: torch.device,
) -> dict:
    sentences = read_jsonl(eval_dir / "showcase_sentences.jsonl")
    pairs = read_jsonl(eval_dir / "showcase_pairs.jsonl")

    sent_embs = embedder.encode(
        [s["text"] for s in sentences],
        tokenizer=tokenizer,
        mode="query",
        batch_size=batch_size,
        max_length=max_length,
        device=device,
    )
    pair_a_embs = embedder.encode(
        [p["text_a"] for p in pairs],
        tokenizer=tokenizer,
        mode="query",
        batch_size=batch_size,
        max_length=max_length,
        device=device,
    )
    pair_b_embs = embedder.encode(
        [p["text_b"] for p in pairs],
        tokenizer=tokenizer,
        mode="query",
        batch_size=batch_size,
        max_length=max_length,
        device=device,
    )
    pair_cos = (
        F.normalize(pair_a_embs, p=2, dim=-1) * F.normalize(pair_b_embs, p=2, dim=-1)
    ).sum(dim=-1)

    pair_results = []
    for p, score in zip(pairs, pair_cos.tolist()):
        pair_results.append({**p, "cosine_similarity": round(float(score), 4)})

    sentence_records = []
    for s, vec in zip(sentences, sent_embs.tolist()):
        sentence_records.append({**s, "embedding": [round(float(x), 6) for x in vec]})

    return {
        "sentences": sentence_records,
        "pairs": pair_results,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate trained embedding model.")
    parser.add_argument("--model-dir", required=True)
    parser.add_argument("--config", default="ml/configs/eval.yaml")
    parser.add_argument(
        "--baseline-metrics",
        default="artifacts/models/baseline_raw/baseline_metrics.json",
    )
    parser.add_argument(
        "--baseline-showcase",
        default="artifacts/models/baseline_raw/showcase_snapshot.json",
    )
    parser.add_argument("--device", default="auto")
    parser.add_argument("--label", default=None)
    args = parser.parse_args()

    repo_root = find_repo_root(Path(__file__).resolve())
    with (repo_root / args.config).open("r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    set_seed(42)
    device = resolve_device(args.device)
    model_dir = Path(args.model_dir)
    if not model_dir.is_absolute():
        model_dir = repo_root / model_dir
    label = args.label or model_dir.name
    eval_dir = repo_root / cfg["eval_data_dir"]

    with RunMonitor(
        stage=f"eval_{label}",
        monitoring_root=repo_root / "monitoring",
        config={**cfg, "model_dir": str(model_dir), "label": label},
        device=device,
    ) as monitor:
        monitor.info(f"Loading trained artifact from {model_dir} onto {device}...")
        tokenizer = AutoTokenizer.from_pretrained(str(model_dir))
        embedder = ModernBERTEmbedder.from_pretrained(model_dir).to(device)
        embedder.eval()

        sts_records = read_jsonl(eval_dir / "stsb_test.jsonl")
        corpus_records = read_jsonl(eval_dir / "retrieval_corpus.jsonl")
        query_records = read_jsonl(eval_dir / "retrieval_queries.jsonl")

        suite = evaluate_matryoshka_suite(
            embedder=embedder,
            tokenizer=tokenizer,
            sts_records=sts_records,
            retrieval_corpus=corpus_records,
            retrieval_queries=query_records,
            matryoshka_dims=cfg["matryoshka_dims"],
            retrieval_ks=cfg["retrieval_ks"],
            batch_size=cfg["batch_size"],
            max_length=cfg["max_length"],
            device=device,
        )
        showcase = _compute_showcase_snapshot(
            embedder=embedder,
            tokenizer=tokenizer,
            eval_dir=eval_dir,
            batch_size=cfg["batch_size"],
            max_length=cfg["max_length"],
            device=device,
        )

        metrics_payload = {
            "model_label": label,
            "backbone_name": embedder.backbone_name,
            "run_id": monitor.run_id,
            **suite,
        }
        (model_dir / "eval_metrics.json").write_text(
            json.dumps(metrics_payload, indent=2), encoding="utf-8"
        )
        (model_dir / "showcase_snapshot.json").write_text(
            json.dumps(showcase, indent=2), encoding="utf-8"
        )

        h = suite["headline"]
        monitor.set_summary_metrics(
            {
                "sts_spearman_768": h["sts_spearman"],
                "anisotropy_768": h["anisotropy"],
                "alignment_768": h["alignment"],
                "uniformity_768": h["uniformity"],
                "recall@1_768": h["recall@1"],
                "recall@5_768": h["recall@5"],
                "recall@10_768": h["recall@10"],
                "mrr@10_768": h["mrr@10"],
                "ndcg@10_768": h["ndcg@10"],
            }
        )

        dim_rows = [
            "| Dim | STS Spearman | Anisotropy | Alignment | Uniformity | Recall@1 | Recall@5 | Recall@10 | MRR@10 | NDCG@10 |",
            "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
        ]
        for dim in suite["dims"]:
            m = suite["per_dim"][str(dim)]
            dim_rows.append(
                f"| `{dim}` | `{m['sts_spearman']:.4f}` | `{m['anisotropy']:.4f}` | "
                f"`{m['alignment']:.4f}` | `{m['uniformity']:.4f}` | "
                f"`{m['recall@1']:.4f}` | `{m['recall@5']:.4f}` | `{m['recall@10']:.4f}` | "
                f"`{m['mrr@10']:.4f}` | `{m['ndcg@10']:.4f}` |"
            )
        monitor.add_report_section(f"{label} Across Matryoshka Dimensions", "\n".join(dim_rows))

        baseline_path = repo_root / args.baseline_metrics
        if baseline_path.is_file():
            baseline = json.loads(baseline_path.read_text(encoding="utf-8"))
            bh = baseline["headline"]
            compare_fields = [
                ("STS Spearman (higher=better)", "sts_spearman"),
                ("Anisotropy (lower=better)", "anisotropy"),
                ("Alignment (lower=better)", "alignment"),
                ("Uniformity (lower=better)", "uniformity"),
                ("Recall@1", "recall@1"),
                ("Recall@5", "recall@5"),
                ("Recall@10", "recall@10"),
                ("MRR@10", "mrr@10"),
                ("NDCG@10", "ndcg@10"),
            ]
            delta_rows = [
                f"| Metric (768d) | Raw Baseline | {label} | Delta |",
                "| :--- | :--- | :--- | :--- |",
            ]
            for display_name, key in compare_fields:
                before = float(bh[key])
                after = float(h[key])
                diff = after - before
                sign = "+" if diff >= 0 else ""
                delta_rows.append(
                    f"| {display_name} | `{before:.4f}` | `{after:.4f}` | `{sign}{diff:.4f}` |"
                )
            monitor.add_report_section("Before vs. After Training Comparison (768d)", "\n".join(delta_rows))

        baseline_showcase_path = repo_root / args.baseline_showcase
        if baseline_showcase_path.is_file():
            base_show = json.loads(baseline_showcase_path.read_text(encoding="utf-8"))
            base_pairs = base_show.get("pairs", [])
            pair_rows = [
                f"| Category | Text A | Text B | Raw Cosine | {label} Cosine | Delta |",
                "| :--- | :--- | :--- | :--- | :--- | :--- |",
            ]
            for bp, ap in zip(base_pairs, showcase["pairs"]):
                b_cos = float(bp["cosine_similarity"])
                a_cos = float(ap["cosine_similarity"])
                diff = a_cos - b_cos
                sign = "+" if diff >= 0 else ""
                pair_rows.append(
                    f"| `{ap['category']}` | {ap['text_a']} | {ap['text_b']} | "
                    f"`{b_cos:.4f}` | `{a_cos:.4f}` | `{sign}{diff:.4f}` |"
                )
            monitor.add_report_section("Showcase Pairs: Before vs. After", "\n".join(pair_rows))

        monitor.log_metric(step=1, metrics=h)


if __name__ == "__main__":
    main()
