"""Evaluate raw pretrained ModernBERT-base ('Before Training' baseline snapshot)."""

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
    parser = argparse.ArgumentParser(description="Evaluate raw ModernBERT-base baseline.")
    parser.add_argument("--config", default="ml/configs/eval.yaml")
    parser.add_argument("--device", default="auto")
    parser.add_argument("--output-dir", default="artifacts/models/baseline_raw")
    args = parser.parse_args()

    repo_root = find_repo_root(Path(__file__).resolve())
    with (repo_root / args.config).open("r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    set_seed(42)
    device = resolve_device(args.device)
    eval_dir = repo_root / cfg["eval_data_dir"]
    output_dir = repo_root / args.output_dir
    output_dir.mkdir(parents=True, exist_ok=True)

    with RunMonitor(
        stage="eval_baseline",
        monitoring_root=repo_root / "monitoring",
        config=cfg,
        device=device,
    ) as monitor:
        backbone_name = cfg["backbone"]
        monitor.info(f"Loading raw pretrained backbone '{backbone_name}' onto {device}...")
        tokenizer = AutoTokenizer.from_pretrained(backbone_name)
        embedder = ModernBERTEmbedder.from_pretrained(
            backbone_name,
            query_prefix=cfg["query_prefix"],
            passage_prefix=cfg["passage_prefix"],
            matryoshka_dims=cfg["matryoshka_dims"],
        ).to(device)
        embedder.eval()

        sts_records = read_jsonl(eval_dir / "stsb_test.jsonl")
        corpus_records = read_jsonl(eval_dir / "retrieval_corpus.jsonl")
        query_records = read_jsonl(eval_dir / "retrieval_queries.jsonl")

        monitor.info(
            f"Running Matryoshka baseline evaluation: stsb_test={len(sts_records)}, "
            f"queries={len(query_records)}, corpus={len(corpus_records)}"
        )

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
            "model_label": "baseline_raw",
            "backbone_name": backbone_name,
            "run_id": monitor.run_id,
            **suite,
        }
        (output_dir / "baseline_metrics.json").write_text(
            json.dumps(metrics_payload, indent=2), encoding="utf-8"
        )
        (output_dir / "showcase_snapshot.json").write_text(
            json.dumps(showcase, indent=2), encoding="utf-8"
        )
        manifest = {
            "model_label": "baseline_raw",
            "backbone_name": backbone_name,
            "hidden_size": embedder.hidden_size,
            "query_prefix": embedder.query_prefix,
            "passage_prefix": embedder.passage_prefix,
            "matryoshka_dims": embedder.matryoshka_dims,
            "pooling": "attention_masked_mean",
            "normalize": "l2",
            "trained": False,
            "baseline_run_id": monitor.run_id,
        }
        (output_dir / "manifest.json").write_text(
            json.dumps(manifest, indent=2), encoding="utf-8"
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

        pair_rows = [
            "| Category | Text A | Text B | Raw Cosine |",
            "| :--- | :--- | :--- | :--- |",
        ]
        for p in showcase["pairs"]:
            pair_rows.append(
                f"| `{p['category']}` | {p['text_a']} | {p['text_b']} | `{p['cosine_similarity']:.4f}` |"
            )

        monitor.add_report_section("Raw ModernBERT-base (Before Training) Across Dimensions", "\n".join(dim_rows))
        monitor.add_report_section("Curated Showcase Pair Scores (Before Training)", "\n".join(pair_rows))
        monitor.log_metric(step=0, metrics=h)


if __name__ == "__main__":
    main()
