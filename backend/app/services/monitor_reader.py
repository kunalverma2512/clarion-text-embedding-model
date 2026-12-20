"""Reader for monitoring/ ledger, per-run artifacts, and Before-vs-After benchmarks."""

from __future__ import annotations

import json
from pathlib import Path
import re
from typing import Any

import yaml

from app.core.config import Settings


_VALID_RUN_ID = re.compile(r"^[A-Za-z0-9_-]+$")


class MonitoringService:
    """Serves structured logs, step metrics, reports, and benchmark comparisons."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def list_runs(self) -> list[dict[str, Any]]:
        ledger_path = self.settings.resolved_monitoring_dir / "ledger.jsonl"
        if not ledger_path.is_file():
            return []
        runs: list[dict[str, Any]] = []
        for line in ledger_path.read_text(encoding="utf-8").splitlines():
            stripped = line.strip()
            if stripped:
                runs.append(json.loads(stripped))
        return list(reversed(runs))

    def get_run_detail(self, run_id: str) -> dict[str, Any]:
        if not _VALID_RUN_ID.match(run_id):
            raise ValueError(f"Invalid run_id format: '{run_id}'")

        run_dir = self.settings.resolved_monitoring_dir / "runs" / run_id
        if not run_dir.is_dir():
            raise FileNotFoundError(f"Run directory not found for run_id='{run_id}'")

        telemetry_path = run_dir / "system_telemetry.json"
        telemetry = (
            json.loads(telemetry_path.read_text(encoding="utf-8"))
            if telemetry_path.is_file()
            else {}
        )

        config_path = run_dir / "config_snapshot.yaml"
        config = (
            yaml.safe_load(config_path.read_text(encoding="utf-8")) or {}
            if config_path.is_file()
            else {}
        )

        metrics_path = run_dir / "metrics.jsonl"
        metrics_series: list[dict[str, Any]] = []
        if metrics_path.is_file():
            for line in metrics_path.read_text(encoding="utf-8").splitlines():
                if line.strip():
                    metrics_series.append(json.loads(line))

        report_path = run_dir / "summary_report.md"
        summary_report_md = (
            report_path.read_text(encoding="utf-8") if report_path.is_file() else ""
        )

        return {
            "run_id": run_id,
            "stage": telemetry.get("stage", "unknown"),
            "status": telemetry.get("status", "unknown"),
            "telemetry": telemetry,
            "config": config,
            "metrics_series": metrics_series,
            "summary_report_md": summary_report_md,
        }

    def get_benchmarks(self) -> dict[str, Any]:
        base_dir = self.settings.resolved_baseline_model_dir
        trained_dir = self.settings.resolved_trained_model_dir

        base_metrics_path = base_dir / "baseline_metrics.json"
        trained_metrics_path = trained_dir / "eval_metrics.json"
        train_summary_path = trained_dir / "training_summary.json"

        baseline = (
            json.loads(base_metrics_path.read_text(encoding="utf-8"))
            if base_metrics_path.is_file()
            else None
        )
        trained = (
            json.loads(trained_metrics_path.read_text(encoding="utf-8"))
            if trained_metrics_path.is_file()
            else None
        )
        training_summary = (
            json.loads(train_summary_path.read_text(encoding="utf-8"))
            if train_summary_path.is_file()
            else None
        )

        headline_comparison: list[dict[str, Any]] = []
        if baseline and trained:
            bh = baseline.get("headline", {})
            th = trained.get("headline", {})
            fields = [
                ("sts_spearman", "STS-B Spearman", "higher"),
                ("anisotropy", "Anisotropy", "lower"),
                ("alignment", "Alignment", "lower"),
                ("uniformity", "Uniformity", "lower"),
                ("recall@1", "Recall@1", "higher"),
                ("recall@5", "Recall@5", "higher"),
                ("recall@10", "Recall@10", "higher"),
                ("mrr@10", "MRR@10", "higher"),
                ("ndcg@10", "NDCG@10", "higher"),
            ]
            for key, label, direction in fields:
                b_val = float(bh[key])
                t_val = float(th[key])
                headline_comparison.append(
                    {
                        "key": key,
                        "label": label,
                        "better_direction": direction,
                        "baseline": round(b_val, 4),
                        "trained": round(t_val, 4),
                        "delta": round(t_val - b_val, 4),
                    }
                )

        base_snap_path = base_dir / "showcase_snapshot.json"
        trained_snap_path = trained_dir / "showcase_snapshot.json"
        showcase_pairs_comparison: list[dict[str, Any]] = []
        if base_snap_path.is_file() and trained_snap_path.is_file():
            b_pairs = json.loads(base_snap_path.read_text(encoding="utf-8")).get("pairs", [])
            t_pairs = json.loads(trained_snap_path.read_text(encoding="utf-8")).get("pairs", [])
            for bp, tp in zip(b_pairs, t_pairs):
                b_cos = float(bp["cosine_similarity"])
                t_cos = float(tp["cosine_similarity"])
                showcase_pairs_comparison.append(
                    {
                        "category": tp["category"],
                        "text_a": tp["text_a"],
                        "text_b": tp["text_b"],
                        "expected": tp.get("expected", ""),
                        "baseline_cosine": round(b_cos, 4),
                        "trained_cosine": round(t_cos, 4),
                        "delta": round(t_cos - b_cos, 4),
                    }
                )

        return {
            "baseline": baseline,
            "trained": trained,
            "training_summary": training_summary,
            "headline_comparison": headline_comparison,
            "showcase_pairs_comparison": showcase_pairs_comparison,
        }
