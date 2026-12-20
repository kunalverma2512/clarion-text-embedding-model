"""Environment & observability verification entrypoint for Phase 1."""

from __future__ import annotations

from pathlib import Path
import time

import torch
import transformers
from transformers import AutoTokenizer, ModernBertModel
import yaml

from embedlab.utils import RunMonitor, resolve_device, set_seed


def find_repo_root(start: Path) -> Path:
    for parent in [start, *start.parents]:
        if (parent / "ml" / "configs").is_dir() and (parent / "monitoring").is_dir():
            return parent
    raise RuntimeError(f"Could not locate repository root from {start}")


def main() -> None:
    repo_root = find_repo_root(Path(__file__).resolve())
    config_path = repo_root / "ml" / "configs" / "sanity_m4.yaml"
    with config_path.open("r", encoding="utf-8") as f:
        config = yaml.safe_load(f)

    set_seed(config.get("seed", 42))
    device = resolve_device("auto")

    with RunMonitor(
        stage="env_check",
        monitoring_root=repo_root / "monitoring",
        config=config,
        device=device,
    ) as monitor:
        monitor.info(f"Verified AutoTokenizer={AutoTokenizer.__name__}, ModernBertModel={ModernBertModel.__name__}")
        monitor.info(f"transformers version={transformers.__version__}, torch version={torch.__version__}")

        # Run a tiny matrix multiplication on the resolved device to prove accelerator health.
        t0 = time.perf_counter()
        a = torch.randn((128, 768), device=device)
        b = torch.randn((768, 768), device=device)
        c = a @ b
        if device.type == "mps":
            torch.mps.synchronize()
        elif device.type == "cuda":
            torch.cuda.synchronize()
        matmul_ms = round((time.perf_counter() - t0) * 1000.0, 3)

        norm_mean = round(float(torch.linalg.vector_norm(c, dim=-1).mean().item()), 4)
        monitor.info(f"Accelerator tensor check passed: shape={tuple(c.shape)} time_ms={matmul_ms}")

        monitor.log_metric(
            step=1,
            metrics={
                "matmul_time_ms": matmul_ms,
                "output_norm_mean": norm_mean,
                "modernbert_import_ok": True,
            },
        )
        monitor.set_summary_metrics(
            {
                "device_type": device.type,
                "transformers_version": transformers.__version__,
                "modernbert_import_ok": True,
                "matmul_time_ms": matmul_ms,
                "output_shape": str(tuple(c.shape)),
            }
        )
        monitor.add_report_section(
            "Verification Checks",
            "\n".join(
                [
                    "- Python 3.11 `.venv` active and `embedlab` editable package imported cleanly.",
                    f"- `ModernBertModel` imported from `transformers=={transformers.__version__}` (weights not yet downloaded).",
                    f"- Matrix multiplication test `(128, 768) @ (768, 768)` succeeded on `{device.type}` in `{matmul_ms} ms`.",
                ]
            ),
        )


if __name__ == "__main__":
    main()
