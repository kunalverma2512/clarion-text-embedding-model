"""Centralized run observability: logs, metrics, telemetry, and reports."""

from __future__ import annotations

from datetime import datetime, timezone
import json
import logging
from pathlib import Path
import sys
import time
import traceback
from typing import Any

import torch
import yaml

from embedlab.utils.device import get_device_info, get_memory_snapshot, resolve_device


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _create_unique_run_dir(runs_root: Path, stage: str) -> tuple[str, Path]:
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    base_id = f"{timestamp}_{stage}"
    candidate = runs_root / base_id
    if not candidate.exists():
        candidate.mkdir(parents=True, exist_ok=False)
        return base_id, candidate

    suffix = 1
    while True:
        run_id = f"{base_id}_{suffix:02d}"
        candidate = runs_root / run_id
        if not candidate.exists():
            candidate.mkdir(parents=True, exist_ok=False)
            return run_id, candidate
        suffix += 1


class RunMonitor:
    """Tracks every ML execution into a self-contained monitoring folder and master ledger."""

    def __init__(
        self,
        stage: str,
        monitoring_root: str | Path = "monitoring",
        config: dict[str, Any] | None = None,
        device: torch.device | None = None,
    ) -> None:
        self.stage = stage
        self.monitoring_root = Path(monitoring_root)
        self.runs_root = self.monitoring_root / "runs"
        self.runs_root.mkdir(parents=True, exist_ok=True)
        self.ledger_path = self.monitoring_root / "ledger.jsonl"

        self.config: dict[str, Any] = dict(config) if config else {}
        self.device = device or resolve_device("auto")
        self.device_info = get_device_info(self.device)

        self.run_id, self.run_dir = _create_unique_run_dir(self.runs_root, stage)
        self.config_path = self.run_dir / "config_snapshot.yaml"
        self.log_path = self.run_dir / "process.log"
        self.metrics_path = self.run_dir / "metrics.jsonl"
        self.telemetry_path = self.run_dir / "system_telemetry.json"
        self.report_path = self.run_dir / "summary_report.md"

        self._started_iso = _utc_now_iso()
        self._start_perf = time.perf_counter()
        self._finalized = False

        self.summary_metrics: dict[str, Any] = {}
        self.report_sections: list[tuple[str, str]] = []
        self._peak_rss_mb = 0.0
        self._peak_accel_mb = 0.0

        with self.config_path.open("w", encoding="utf-8") as f:
            yaml.safe_dump(self.config, f, sort_keys=False)

        self._logger, self._handlers = self._setup_logger()
        self._update_peak_memory()
        self.info(
            f"Run initialized: run_id={self.run_id} device={self.device_info.device_type} "
            f"({self.device_info.device_name})"
        )

    def _setup_logger(self) -> tuple[logging.Logger, list[logging.Handler]]:
        logger = logging.getLogger(f"embedlab.run.{self.run_id}")
        logger.setLevel(logging.INFO)
        logger.propagate = False

        formatter = logging.Formatter(
            fmt="%(asctime)s | %(levelname)s | %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )

        file_handler = logging.FileHandler(self.log_path, encoding="utf-8")
        file_handler.setFormatter(formatter)

        stream_handler = logging.StreamHandler(sys.stdout)
        stream_handler.setFormatter(formatter)

        logger.addHandler(file_handler)
        logger.addHandler(stream_handler)
        return logger, [file_handler, stream_handler]

    def _close_logger(self) -> None:
        for handler in self._handlers:
            handler.flush()
            self._logger.removeHandler(handler)
            handler.close()
        self._handlers.clear()

    def _update_peak_memory(self) -> dict[str, float]:
        snap = get_memory_snapshot(self.device)
        self._peak_rss_mb = max(self._peak_rss_mb, snap.get("process_rss_mb", 0.0))
        accel_mb = (
            snap.get("cuda_allocated_mb")
            or snap.get("mps_allocated_mb")
            or 0.0
        )
        self._peak_accel_mb = max(self._peak_accel_mb, accel_mb)
        return snap

    def info(self, msg: str) -> None:
        self._logger.info(msg)

    def warning(self, msg: str) -> None:
        self._logger.warning(msg)

    def error(self, msg: str) -> None:
        self._logger.error(msg)

    def log_metric(self, step: int, metrics: dict[str, Any]) -> None:
        snap = self._update_peak_memory()
        payload = {
            "timestamp": _utc_now_iso(),
            "step": step,
            **metrics,
            "memory": snap,
        }
        with self.metrics_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(payload) + "\n")

    def set_summary_metrics(self, metrics: dict[str, Any]) -> None:
        self.summary_metrics.update(metrics)

    def add_report_section(self, heading: str, body: str) -> None:
        self.report_sections.append((heading, body.strip()))

    def finalize(self, status: str = "completed", error: str | None = None) -> None:
        if self._finalized:
            return
        self._finalized = True

        self._update_peak_memory()
        ended_iso = _utc_now_iso()
        duration_sec = round(time.perf_counter() - self._start_perf, 3)

        telemetry = {
            "run_id": self.run_id,
            "stage": self.stage,
            "status": status,
            "error": error,
            "started_at": self._started_iso,
            "ended_at": ended_iso,
            "duration_sec": duration_sec,
            "peak_process_rss_mb": round(self._peak_rss_mb, 2),
            "peak_accelerator_mb": round(self._peak_accel_mb, 2),
            "device": self.device_info.to_dict(),
        }
        with self.telemetry_path.open("w", encoding="utf-8") as f:
            json.dump(telemetry, f, indent=2)

        self._write_summary_report(telemetry)

        ledger_entry = {
            "run_id": self.run_id,
            "stage": self.stage,
            "status": status,
            "started_at": self._started_iso,
            "ended_at": ended_iso,
            "duration_sec": duration_sec,
            "device_type": self.device_info.device_type,
            "summary_metrics": self.summary_metrics,
            "run_dir": str(self.run_dir),
            "error": error,
        }
        with self.ledger_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(ledger_entry) + "\n")

        self.info(
            f"Run finalized: status={status} duration={duration_sec}s "
            f"peak_rss_mb={self._peak_rss_mb:.2f}"
        )
        self._close_logger()

    def _write_summary_report(self, telemetry: dict[str, Any]) -> None:
        lines: list[str] = [
            f"# Run Summary Report: `{self.run_id}`",
            "",
            f"- **Stage:** `{self.stage}`",
            f"- **Status:** `{telemetry['status']}`",
            f"- **Started (UTC):** `{telemetry['started_at']}`",
            f"- **Ended (UTC):** `{telemetry['ended_at']}`",
            f"- **Duration:** `{telemetry['duration_sec']}s`",
            "",
            "## System Telemetry",
            "",
            "| Field | Value |",
            "| :--- | :--- |",
            f"| Device | `{self.device_info.device_type}` ({self.device_info.device_name}) |",
            f"| Python / PyTorch | `{self.device_info.python_version}` / `{self.device_info.torch_version}` |",
            f"| Transformers | `{self.device_info.transformers_version}` |",
            f"| System RAM | `{self.device_info.ram_total_gb} GB` |",
            f"| Peak Process RSS | `{telemetry['peak_process_rss_mb']} MB` |",
            f"| Peak Accelerator Memory | `{telemetry['peak_accelerator_mb']} MB` |",
        ]

        if telemetry["error"]:
            lines.extend(["", "## Error", "", "```text", telemetry["error"], "```"])

        if self.summary_metrics:
            lines.extend(["", "## Key Metrics", "", "| Metric | Value |", "| :--- | :--- |"])
            for key, val in self.summary_metrics.items():
                lines.append(f"| `{key}` | `{val}` |")

        for heading, body in self.report_sections:
            lines.extend(["", f"## {heading}", "", body])

        if self.config:
            lines.extend(
                [
                    "",
                    "## Config Snapshot",
                    "",
                    "```yaml",
                    yaml.safe_dump(self.config, sort_keys=False).strip(),
                    "```",
                ]
            )

        lines.append("")
        self.report_path.write_text("\n".join(lines), encoding="utf-8")

    def __enter__(self) -> RunMonitor:
        return self

    def __exit__(self, exc_type, exc_val, exc_tb) -> bool:
        if exc_type is not None:
            tb = "".join(traceback.format_exception(exc_type, exc_val, exc_tb))
            self.error(f"Run failed with exception:\n{tb}")
            self.finalize(status="failed", error=f"{exc_type.__name__}: {exc_val}")
            return False
        self.finalize(status="completed")
        return False
