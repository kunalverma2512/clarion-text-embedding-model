"""Device resolution, capability inspection, and memory telemetry."""

from __future__ import annotations

from dataclasses import asdict, dataclass
import platform
import psutil
import torch
import transformers


@dataclass(frozen=True)
class DeviceInfo:
    """Hardware and runtime environment details captured for telemetry."""

    device_type: str
    device_name: str
    supports_bf16: bool
    supports_fp16: bool
    ram_total_gb: float
    vram_total_gb: float | None
    python_version: str
    torch_version: str
    transformers_version: str

    def to_dict(self) -> dict:
        return asdict(self)


def resolve_device(preferred: str = "auto") -> torch.device:
    """Resolve PyTorch compute device from 'auto', 'cuda', 'mps', or 'cpu'."""
    normalized = preferred.strip().lower()
    if normalized == "auto":
        if torch.cuda.is_available():
            return torch.device("cuda")
        if hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
            return torch.device("mps")
        return torch.device("cpu")

    if normalized == "cuda":
        if not torch.cuda.is_available():
            raise RuntimeError("Requested 'cuda' device, but CUDA is not available.")
        return torch.device("cuda")

    if normalized == "mps":
        if not (hasattr(torch.backends, "mps") and torch.backends.mps.is_available()):
            raise RuntimeError("Requested 'mps' device, but Apple MPS is not available.")
        return torch.device("mps")

    if normalized == "cpu":
        return torch.device("cpu")

    raise ValueError(
        f"Unsupported device '{preferred}'. Expected one of: 'auto', 'cuda', 'mps', 'cpu'."
    )


def get_device_info(device: torch.device | None = None) -> DeviceInfo:
    """Collect hardware capabilities and library versions."""
    target = device or resolve_device("auto")
    ram_total_gb = round(psutil.virtual_memory().total / (1024**3), 2)

    device_name = platform.processor() or platform.machine() or "CPU"
    supports_bf16 = False
    supports_fp16 = False
    vram_total_gb: float | None = None

    if target.type == "cuda":
        idx = target.index if target.index is not None else torch.cuda.current_device()
        props = torch.cuda.get_device_properties(idx)
        device_name = props.name
        vram_total_gb = round(props.total_memory / (1024**3), 2)
        supports_bf16 = bool(torch.cuda.is_bf16_supported())
        supports_fp16 = True
    elif target.type == "mps":
        device_name = f"Apple Silicon MPS ({platform.machine()})"
        supports_fp16 = True
        # PyTorch MPS bf16 support depends on OS/PyTorch build.
        supports_bf16 = bool(
            hasattr(torch.backends.mps, "is_macos_or_newer")
            and torch.backends.mps.is_macos_or_newer(14, 0)
        )

    return DeviceInfo(
        device_type=target.type,
        device_name=device_name,
        supports_bf16=supports_bf16,
        supports_fp16=supports_fp16,
        ram_total_gb=ram_total_gb,
        vram_total_gb=vram_total_gb,
        python_version=platform.python_version(),
        torch_version=torch.__version__,
        transformers_version=transformers.__version__,
    )


def get_memory_snapshot(device: torch.device) -> dict[str, float]:
    """Capture current process RAM and accelerator memory usage in megabytes."""
    rss_mb = round(psutil.Process().memory_info().rss / (1024**2), 2)
    snapshot: dict[str, float] = {"process_rss_mb": rss_mb}

    if device.type == "cuda" and torch.cuda.is_available():
        snapshot["cuda_allocated_mb"] = round(torch.cuda.memory_allocated(device) / (1024**2), 2)
        snapshot["cuda_reserved_mb"] = round(torch.cuda.memory_reserved(device) / (1024**2), 2)
    elif device.type == "mps" and hasattr(torch, "mps"):
        if hasattr(torch.mps, "current_allocated_memory"):
            snapshot["mps_allocated_mb"] = round(
                torch.mps.current_allocated_memory() / (1024**2), 2
            )
        if hasattr(torch.mps, "driver_allocated_memory"):
            snapshot["mps_driver_mb"] = round(
                torch.mps.driver_allocated_memory() / (1024**2), 2
            )

    return snapshot
