"""Strict Pydantic v2 request and response schemas for API v1."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


VALID_DIMS = Literal[768, 512, 256, 128, 64]
VALID_TEXT_MODES = Literal["query", "passage", "raw"]
VALID_MODELS = Literal["trained", "baseline"]


class HealthResponse(BaseModel):
    status: str
    mode: Literal["live", "showcase_only"]
    live_inference_enabled: bool
    trained_model_loaded: bool
    baseline_model_loaded: bool
    device: str
    available_matryoshka_dims: list[int]
    trained_manifest: dict[str, Any] | None = None


class EmbedRequest(BaseModel):
    texts: list[str] = Field(..., min_length=1, max_length=32)
    mode: VALID_TEXT_MODES = "query"
    dim: VALID_DIMS = 768
    model: VALID_MODELS = "trained"


class EmbedResponse(BaseModel):
    model: str
    mode: str
    dim: int
    count: int
    norms: list[float]
    embeddings: list[list[float]]
    latency_ms: float


class CompareRequest(BaseModel):
    text_a: str = Field(..., min_length=1, max_length=2000)
    text_b: str = Field(..., min_length=1, max_length=2000)
    mode: VALID_TEXT_MODES = "query"
    dim: VALID_DIMS = 768
    include_baseline: bool = True


class CompareResponse(BaseModel):
    dim: int
    mode: str
    trained_cosine: float
    baseline_cosine: float | None = None
    delta: float | None = None
    matryoshka_curve: dict[str, float]
    latency_ms: float


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=2000)
    dim: VALID_DIMS = 768
    top_k: int = Field(default=5, ge=1, le=40)
    model: VALID_MODELS = "trained"


class SearchResultItem(BaseModel):
    rank: int
    id: str
    topic: str
    text: str
    score: float


class SearchResponse(BaseModel):
    query: str
    dim: int
    model: str
    storage_savings_ratio: float
    latency_ms: float
    results: list[SearchResultItem]


class InspectRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    mode: VALID_TEXT_MODES = "query"
    max_length: int = Field(default=128, ge=8, le=512)


class InspectResponse(BaseModel):
    formatted_text: str
    tokens: list[str]
    input_ids: list[int]
    attention_mask: list[int]
    real_token_count: int
    padding_token_count: int
    token_norms: list[float]
    embedding_preview: list[float]
    embedding_dim: int
    embedding_norm: float
    latency_ms: float


class Project2DRequest(BaseModel):
    source: Literal["showcase_before_after", "custom_live"] = "showcase_before_after"
    dim: VALID_DIMS = 768
    texts: list[str] | None = Field(default=None, max_length=32)
    topics: list[str] | None = Field(default=None, max_length=32)


class Point2D(BaseModel):
    id: str
    topic: str
    text: str
    x: float
    y: float


class Project2DResponse(BaseModel):
    source: str
    dim: int
    method: str = "pca_svd"
    explained_variance_ratio: list[float]
    baseline_points: list[Point2D]
    trained_points: list[Point2D]


class BenchmarkComparisonResponse(BaseModel):
    baseline: dict[str, Any] | None = None
    trained: dict[str, Any] | None = None
    training_summary: dict[str, Any] | None = None
    headline_comparison: list[dict[str, Any]]
    showcase_pairs_comparison: list[dict[str, Any]]


class RunsLedgerResponse(BaseModel):
    total_runs: int
    runs: list[dict[str, Any]]


class RunDetailResponse(BaseModel):
    run_id: str
    stage: str
    status: str
    telemetry: dict[str, Any]
    config: dict[str, Any]
    metrics_series: list[dict[str, Any]]
    summary_report_md: str
