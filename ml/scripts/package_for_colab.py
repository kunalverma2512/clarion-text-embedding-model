"""Package ml/ code, configs, baseline metrics, and held-out eval data for Google Colab."""

from __future__ import annotations

import argparse
from pathlib import Path
import zipfile


def find_repo_root(start: Path) -> Path:
    for parent in [start, *start.parents]:
        if (parent / "ml" / "configs").is_dir() and (parent / "monitoring").is_dir():
            return parent
    raise RuntimeError(f"Could not locate repository root from {start}")


def build_colab_bundle(repo_root: Path, out_zip: Path) -> tuple[int, float]:
    out_zip.parent.mkdir(parents=True, exist_ok=True)
    files_to_pack: list[Path] = []

    ml_dir = repo_root / "ml"
    files_to_pack.append(ml_dir / "pyproject.toml")
    files_to_pack.extend(sorted((ml_dir / "configs").glob("*.yaml")))
    files_to_pack.extend(sorted((ml_dir / "scripts").glob("*.py")))
    files_to_pack.extend(
        sorted(
            p
            for p in (ml_dir / "src").rglob("*.py")
            if "__pycache__" not in p.parts
        )
    )

    eval_dir = repo_root / "artifacts" / "data" / "eval"
    if eval_dir.is_dir():
        files_to_pack.extend(sorted(eval_dir.glob("*.jsonl")))

    baseline_dir = repo_root / "artifacts" / "models" / "baseline_raw"
    for fname in ("baseline_metrics.json", "showcase_snapshot.json", "manifest.json"):
        fpath = baseline_dir / fname
        if fpath.is_file():
            files_to_pack.append(fpath)

    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for fpath in files_to_pack:
            arcname = fpath.relative_to(repo_root)
            zf.write(fpath, arcname)

    size_kb = round(out_zip.stat().st_size / 1024.0, 2)
    return len(files_to_pack), size_kb


def main() -> None:
    parser = argparse.ArgumentParser(description="Create lightweight zip bundle for Google Colab.")
    parser.add_argument("--output", default="artifacts/embedlab_colab_bundle.zip")
    args = parser.parse_args()

    repo_root = find_repo_root(Path(__file__).resolve())
    out_zip = repo_root / args.output
    count, size_kb = build_colab_bundle(repo_root, out_zip)
    print(f"Created {out_zip} ({count} files, {size_kb} KB / {round(size_kb / 1024.0, 2)} MB)")


if __name__ == "__main__":
    main()
