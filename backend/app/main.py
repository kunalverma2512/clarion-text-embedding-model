"""FastAPI application factory for TEX-EMBEDDING-MODEL serving & showcase."""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1 import router as v1_router
from app.core.config import Settings
from app.services import (
    Geometry2DService,
    LazyModelService,
    LiveInferenceDisabledError,
    MonitoringService,
    ShowcaseSearchIndex,
)


def create_app(settings: Settings | None = None) -> FastAPI:
    resolved_settings = settings or Settings()

    @asynccontextmanager
    async def lifespan(app_instance: FastAPI):
        if (
            resolved_settings.live_inference_enabled
            and not resolved_settings.lazy_load_model
        ):
            app_instance.state.model_service.get_model_pair("trained")
        yield

    application = FastAPI(
        title="TEX-EMBEDDING-MODEL API",
        version="0.1.0",
        description="Era 5 ModernBERT Matryoshka text embedding serving & observability API",
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=resolved_settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.state.settings = resolved_settings
    application.state.model_service = LazyModelService(resolved_settings)
    application.state.search_index = ShowcaseSearchIndex(resolved_settings)
    application.state.geometry_service = Geometry2DService(resolved_settings)
    application.state.monitoring_service = MonitoringService(resolved_settings)

    @application.exception_handler(LiveInferenceDisabledError)
    async def handle_live_disabled(
        _request: Request, exc: LiveInferenceDisabledError
    ) -> JSONResponse:
        return JSONResponse(status_code=503, content={"detail": str(exc)})

    application.include_router(v1_router)
    return application


app = create_app()
