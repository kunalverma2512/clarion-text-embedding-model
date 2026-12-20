"""Optimizer parameter grouping and linear-warmup cosine-decay scheduler."""

from __future__ import annotations

import math

import torch
import torch.nn as nn
from torch.optim import AdamW
from torch.optim.lr_scheduler import LambdaLR


def build_adamw_optimizer(
    model: nn.Module,
    lr: float = 2e-5,
    weight_decay: float = 0.01,
) -> AdamW:
    """Build AdamW separating weight-decayed matrices from bias and normalization parameters."""
    decay_params: list[torch.nn.Parameter] = []
    no_decay_params: list[torch.nn.Parameter] = []

    for name, param in model.named_parameters():
        if not param.requires_grad:
            continue
        is_no_decay = (
            param.ndim < 2
            or name.endswith(".bias")
            or "norm" in name.lower()
        )
        if is_no_decay:
            no_decay_params.append(param)
        else:
            decay_params.append(param)

    param_groups = [
        {"params": decay_params, "weight_decay": float(weight_decay)},
        {"params": no_decay_params, "weight_decay": 0.0},
    ]
    return AdamW(param_groups, lr=float(lr))


def build_cosine_warmup_scheduler(
    optimizer: torch.optim.Optimizer,
    num_warmup_steps: int,
    num_training_steps: int,
    min_lr_ratio: float = 0.0,
) -> LambdaLR:
    """Linear warmup from 0 to 1 followed by cosine decay down to min_lr_ratio."""
    warmup = max(0, int(num_warmup_steps))
    total = max(1, int(num_training_steps))
    min_ratio = float(min_lr_ratio)

    def lr_lambda(current_step: int) -> float:
        step_num = current_step + 1
        if warmup > 0 and step_num <= warmup:
            return float(step_num) / float(warmup)
        if step_num >= total:
            return min_ratio
        denom = max(1, total - warmup)
        progress = float(step_num - warmup) / float(denom)
        cosine = 0.5 * (1.0 + math.cos(math.pi * progress))
        return min_ratio + (1.0 - min_ratio) * cosine

    return LambdaLR(optimizer, lr_lambda)
