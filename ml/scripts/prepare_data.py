"""Prepare curated AllNLI + MS MARCO (with BM25 hard negatives) + held-out eval datasets."""

from __future__ import annotations

import argparse
from pathlib import Path

from embedlab.data import prepare_datasets
from embedlab.utils import RunMonitor, resolve_device, set_seed


def find_repo_root(start: Path) -> Path:
    for parent in [start, *start.parents]:
        if (parent / "ml" / "configs").is_dir() and (parent / "monitoring").is_dir():
            return parent
    raise RuntimeError(f"Could not locate repository root from {start}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare datasets and mine BM25 hard negatives.")
    parser.add_argument("--mode", choices=["sanity", "full"], default="sanity")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--force", action="store_true", help="Rebuild eval datasets even if present.")
    args = parser.parse_args()

    repo_root = find_repo_root(Path(__file__).resolve())
    set_seed(args.seed)
    device = resolve_device("cpu")

    cfg = {
        "mode": args.mode,
        "seed": args.seed,
        "force": args.force,
        "artifacts_data_dir": str(repo_root / "artifacts" / "data"),
    }

    with RunMonitor(
        stage=f"prepare_data_{args.mode}",
        monitoring_root=repo_root / "monitoring",
        config=cfg,
        device=device,
    ) as monitor:
        summary = prepare_datasets(
            mode=args.mode,
            artifacts_data_dir=repo_root / "artifacts" / "data",
            seed=args.seed,
            force=args.force,
            logger=monitor,
        )

        monitor.set_summary_metrics(
            {
                "mode": summary["mode"],
                "train_count": summary["train_count"],
                "train_allnli": summary["train_allnli"],
                "train_msmarco": summary["train_msmarco"],
                "val_count": summary["val_count"],
                "eval_stsb_test": summary["eval_stats"]["stsb_test"],
                "eval_retrieval_queries": summary["eval_stats"]["retrieval_queries"],
                "eval_retrieval_corpus": summary["eval_stats"]["retrieval_corpus"],
            }
        )

        sample_marco = summary.get("sample_msmarco") or {}
        sample_nli = summary.get("sample_allnli") or {}
        monitor.add_report_section(
            "Sample Triplets (Including BM25 Hard Negative)",
            "\n".join(
                [
                    "### MS MARCO + BM25 Hard Negative Example",
                    f"- **Query:** `{sample_marco.get('query', '')}`",
                    f"- **Positive:** `{str(sample_marco.get('positive', ''))[:220]}`",
                    f"- **BM25 Hard Negative:** `{str(sample_marco.get('negative', ''))[:220]}`",
                    "",
                    "### AllNLI Logic Example",
                    f"- **Anchor:** `{sample_nli.get('query', '')}`",
                    f"- **Positive (Entailment):** `{sample_nli.get('positive', '')}`",
                    f"- **Hard Negative (Contradiction):** `{sample_nli.get('negative', '')}`",
                ]
            ),
        )


if __name__ == "__main__":
    main()
