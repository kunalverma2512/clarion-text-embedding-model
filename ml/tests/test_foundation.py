"""Unit tests for Phase 1 foundation utilities: seed, device, and RunMonitor."""

from __future__ import annotations

import json
import random

import numpy as np
import pytest
import torch
import yaml

from embedlab.utils import RunMonitor, get_device_info, get_memory_snapshot, resolve_device, set_seed


def test_set_seed_reproducibility() -> None:
    set_seed(123)
    py_a = [random.random() for _ in range(5)]
    np_a = np.random.rand(5)
    th_a = torch.rand(5)

    set_seed(123)
    py_b = [random.random() for _ in range(5)]
    np_b = np.random.rand(5)
    th_b = torch.rand(5)

    assert py_a == py_b
    np.testing.assert_allclose(np_a, np_b)
    assert torch.allclose(th_a, th_b)


def test_device_resolution_and_info() -> None:
    cpu_dev = resolve_device("cpu")
    assert cpu_dev.type == "cpu"

    auto_dev = resolve_device("auto")
    assert auto_dev.type in {"cuda", "mps", "cpu"}

    info = get_device_info(auto_dev)
    assert info.device_type == auto_dev.type
    assert info.ram_total_gb > 0

    snap = get_memory_snapshot(auto_dev)
    assert snap["process_rss_mb"] > 0

    with pytest.raises(ValueError, match="Unsupported device"):
        resolve_device("tpu_invalid")


def test_run_monitor_creates_all_artifacts_and_ledger(tmp_path) -> None:
    cfg = {"run_name": "unit_test_run", "batch_size": 4, "lr": 1e-4}
    cpu_dev = resolve_device("cpu")

    with RunMonitor(
        stage="unit_test",
        monitoring_root=tmp_path,
        config=cfg,
        device=cpu_dev,
    ) as monitor:
        monitor.info("Step 1 starting")
        monitor.log_metric(step=1, metrics={"loss": 0.42})
        monitor.set_summary_metrics({"final_loss": 0.42})
        monitor.add_report_section("Notes", "Unit test verification section.")

    assert monitor.config_path.exists()
    assert monitor.log_path.exists()
    assert monitor.metrics_path.exists()
    assert monitor.telemetry_path.exists()
    assert monitor.report_path.exists()

    loaded_cfg = yaml.safe_load(monitor.config_path.read_text(encoding="utf-8"))
    assert loaded_cfg == cfg

    metric_lines = monitor.metrics_path.read_text(encoding="utf-8").strip().splitlines()
    assert len(metric_lines) == 1
    metric_record = json.loads(metric_lines[0])
    assert metric_record["step"] == 1
    assert metric_record["loss"] == 0.42

    telemetry = json.loads(monitor.telemetry_path.read_text(encoding="utf-8"))
    assert telemetry["status"] == "completed"
    assert telemetry["stage"] == "unit_test"
    assert telemetry["error"] is None

    report_text = monitor.report_path.read_text(encoding="utf-8")
    assert "Unit test verification section." in report_text
    assert "final_loss" in report_text

    ledger_path = tmp_path / "ledger.jsonl"
    assert ledger_path.exists()
    ledger_lines = ledger_path.read_text(encoding="utf-8").strip().splitlines()
    assert len(ledger_lines) == 1
    ledger_entry = json.loads(ledger_lines[0])
    assert ledger_entry["status"] == "completed"
    assert ledger_entry["summary_metrics"] == {"final_loss": 0.42}


def test_run_monitor_records_failure_cleanly(tmp_path) -> None:
    cpu_dev = resolve_device("cpu")
    monitor_ref = None

    with pytest.raises(RuntimeError, match="deliberate failure"):
        with RunMonitor(
            stage="fail_test",
            monitoring_root=tmp_path,
            config={"test": True},
            device=cpu_dev,
        ) as monitor:
            monitor_ref = monitor
            raise RuntimeError("deliberate failure")

    assert monitor_ref is not None
    telemetry = json.loads(monitor_ref.telemetry_path.read_text(encoding="utf-8"))
    assert telemetry["status"] == "failed"
    assert "RuntimeError: deliberate failure" in telemetry["error"]

    ledger_entry = json.loads((tmp_path / "ledger.jsonl").read_text(encoding="utf-8").strip())
    assert ledger_entry["status"] == "failed"
    assert "RuntimeError: deliberate failure" in ledger_entry["error"]
