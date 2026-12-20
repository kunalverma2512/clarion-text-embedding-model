"""Versioned /api/v1 FastAPI endpoints."""

from __future__ import annotations

import time

from fastapi import APIRouter, HTTPException, Request

from app.schemas import (
    BenchmarkComparisonResponse,
    CompareRequest,
    CompareResponse,
    EmbedRequest,
    EmbedResponse,
    HealthResponse,
    InspectRequest,
    InspectResponse,
    Project2DRequest,
    Project2DResponse,
    RunDetailResponse,
    RunsLedgerResponse,
    SearchRequest,
    SearchResponse,
)

router = APIRouter(prefix="/api/v1", tags=["v1"])


@router.get("/health", response_model=HealthResponse)
def get_health(request: Request) -> HealthResponse:
    settings = request.app.state.settings
    model_svc = request.app.state.model_service
    return HealthResponse(
        status="ok",
        mode="live" if settings.live_inference_enabled else "showcase_only",
        live_inference_enabled=settings.live_inference_enabled,
        trained_model_loaded=model_svc.trained_loaded,
        baseline_model_loaded=model_svc.baseline_loaded,
        device=model_svc.device.type,
        available_matryoshka_dims=settings.matryoshka_dims,
        trained_manifest=model_svc.read_trained_manifest(),
    )


@router.get("/benchmarks", response_model=BenchmarkComparisonResponse)
def get_benchmarks(request: Request) -> BenchmarkComparisonResponse:
    payload = request.app.state.monitoring_service.get_benchmarks()
    return BenchmarkComparisonResponse(**payload)


@router.get("/monitoring/runs", response_model=RunsLedgerResponse)
def list_monitoring_runs(request: Request) -> RunsLedgerResponse:
    runs = request.app.state.monitoring_service.list_runs()
    return RunsLedgerResponse(total_runs=len(runs), runs=runs)


@router.get("/monitoring/runs/{run_id}", response_model=RunDetailResponse)
def get_monitoring_run_detail(run_id: str, request: Request) -> RunDetailResponse:
    try:
        detail = request.app.state.monitoring_service.get_run_detail(run_id)
        return RunDetailResponse(**detail)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/geometry/project-2d", response_model=Project2DResponse)
def project_2d(payload: Project2DRequest, request: Request) -> Project2DResponse:
    geom_svc = request.app.state.geometry_service
    model_svc = request.app.state.model_service
    try:
        if payload.source == "showcase_before_after":
            result = geom_svc.project_showcase(dim=payload.dim)
            return Project2DResponse(**result)

        texts = payload.texts or []
        result = geom_svc.project_custom_live(
            texts=texts,
            topics=payload.topics,
            dim=payload.dim,
            model_service=model_svc,
        )
        return Project2DResponse(**result)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/embed", response_model=EmbedResponse)
def embed_texts(payload: EmbedRequest, request: Request) -> EmbedResponse:
    model_svc = request.app.state.model_service
    vectors, norms, latency_ms = model_svc.encode(
        texts=payload.texts,
        mode=payload.mode,
        dim=payload.dim,
        model_key=payload.model,
    )
    return EmbedResponse(
        model=payload.model,
        mode=payload.mode,
        dim=payload.dim,
        count=len(vectors),
        norms=norms,
        embeddings=vectors,
        latency_ms=latency_ms,
    )


@router.post("/compare", response_model=CompareResponse)
def compare_texts(payload: CompareRequest, request: Request) -> CompareResponse:
    model_svc = request.app.state.model_service
    result = model_svc.compare(
        text_a=payload.text_a,
        text_b=payload.text_b,
        mode=payload.mode,
        dim=payload.dim,
        include_baseline=payload.include_baseline,
    )
    return CompareResponse(**result)


@router.post("/search", response_model=SearchResponse)
def semantic_search(payload: SearchRequest, request: Request) -> SearchResponse:
    model_svc = request.app.state.model_service
    search_idx = request.app.state.search_index

    t0 = time.perf_counter()
    vectors, _, _ = model_svc.encode(
        texts=[payload.query],
        mode="query",
        dim=768,
        model_key=payload.model,
    )
    hits = search_idx.search(
        query_embedding=vectors[0],
        dim=payload.dim,
        top_k=payload.top_k,
        model_key=payload.model,
    )
    latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    savings_ratio = round(768.0 / float(payload.dim), 2)

    return SearchResponse(
        query=payload.query,
        dim=payload.dim,
        model=payload.model,
        storage_savings_ratio=savings_ratio,
        latency_ms=latency_ms,
        results=hits,
    )


@router.post("/inspect", response_model=InspectResponse)
def inspect_tokens(payload: InspectRequest, request: Request) -> InspectResponse:
    model_svc = request.app.state.model_service
    result = model_svc.inspect(
        text=payload.text,
        mode=payload.mode,
        max_length=payload.max_length,
    )
    return InspectResponse(**result)
