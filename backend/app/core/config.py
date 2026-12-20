"""Environment-driven settings for the FastAPI serving backend."""

from __future__ import annotations

from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


def _detect_repo_root() -> Path:
    here = Path(__file__).resolve()
    for parent in [here, *here.parents]:
        if (parent / "monitoring").is_dir() and (parent / "artifacts").is_dir():
            return parent
    return Path.cwd()


class Settings(BaseSettings):
    """Configuration supporting Showcase Mode, Lazy Loading, and Cloud Run switches."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    repo_root: Path = Field(default_factory=_detect_repo_root)
    trained_model_dir: str = "artifacts/models/v1_trained"
    baseline_model_dir: str = "artifacts/models/baseline_raw"
    baseline_backbone: str = "answerdotai/ModernBERT-base"
    monitoring_dir: str = "monitoring"
    eval_data_dir: str = "artifacts/data/eval"

    device: str = "auto"
    live_inference_enabled: bool = True
    allow_baseline_on_demand: bool = True
    lazy_load_model: bool = True

    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
        ]
    )
    max_batch_texts: int = 32
    max_text_chars: int = 2000
    matryoshka_dims: list[int] = Field(default_factory=lambda: [768, 512, 256, 128, 64])

    def _resolve(self, raw_path: str) -> Path:
        p = Path(raw_path)
        return p if p.is_absolute() else (self.repo_root / p)

    @property
    def resolved_trained_model_dir(self) -> Path:
        return self._resolve(self.trained_model_dir)

    @property
    def resolved_baseline_model_dir(self) -> Path:
        return self._resolve(self.baseline_model_dir)

    @property
    def resolved_monitoring_dir(self) -> Path:
        return self._resolve(self.monitoring_dir)

    @property
    def resolved_eval_data_dir(self) -> Path:
        return self._resolve(self.eval_data_dir)
