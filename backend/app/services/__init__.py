"""Backend service layer for inference, vector search, geometry, and monitoring."""

from app.services.geometry_service import Geometry2DService, compute_pca_2d
from app.services.model_service import LazyModelService, LiveInferenceDisabledError
from app.services.monitor_reader import MonitoringService
from app.services.vector_index import ShowcaseSearchIndex

__all__ = [
    "Geometry2DService",
    "LazyModelService",
    "LiveInferenceDisabledError",
    "MonitoringService",
    "ShowcaseSearchIndex",
    "compute_pca_2d",
]
