"""Pure PyTorch contrastive trainer with validation, checkpointing, and RunMonitor logging."""

from __future__ import annotations

import contextlib
import json
from pathlib import Path
import shutil
import time
from typing import Any

import torch
from torch.nn.utils import clip_grad_norm_
from torch.utils.data import DataLoader

from embedlab.losses import MatryoshkaLoss
from embedlab.model import ModernBERTEmbedder
from embedlab.training.grad_cache import grad_cache_step
from embedlab.training.scheduler import build_adamw_optimizer, build_cosine_warmup_scheduler
from embedlab.utils import RunMonitor


class ContrastiveTrainer:
    """Trains ModernBERTEmbedder with Matryoshka InfoNCE loss and optional GradCache."""

    def __init__(
        self,
        model: ModernBERTEmbedder,
        tokenizer: Any,
        loss_fn: MatryoshkaLoss,
        train_loader: DataLoader,
        val_loader: DataLoader | None,
        config: dict[str, Any],
        device: torch.device,
        monitor: RunMonitor,
        output_dir: str | Path,
        backup_dir: str | Path | None = None,
    ) -> None:
        self.model = model
        self.tokenizer = tokenizer
        self.loss_fn = loss_fn
        self.train_loader = train_loader
        self.val_loader = val_loader
        self.config = config
        self.device = device
        self.monitor = monitor
        self.output_dir = Path(output_dir)
        self.backup_dir = Path(backup_dir) if backup_dir else None

        self.epochs = int(config.get("epochs", 1))
        self.lr = float(config.get("learning_rate", 2e-5))
        self.warmup_ratio = float(config.get("warmup_ratio", 0.1))
        self.weight_decay = float(config.get("weight_decay", 0.01))
        self.max_grad_norm = float(config.get("max_grad_norm", 1.0))
        self.precision = str(config.get("precision", "fp32")).lower()
        self.use_grad_cache = bool(config.get("grad_cache", False))
        self.grad_cache_chunk_size = int(config.get("grad_cache_chunk_size", 16))
        self.log_every_steps = max(1, int(config.get("log_every_steps", 10)))

        self.optimizer = build_adamw_optimizer(
            self.model, lr=self.lr, weight_decay=self.weight_decay
        )
        self.scaler = (
            torch.amp.GradScaler("cuda", enabled=True)
            if self.precision == "fp16" and self.device.type == "cuda"
            else None
        )

    def _make_autocast_ctx(self):
        if self.device.type == "cuda":
            if self.precision == "bf16":
                return torch.amp.autocast("cuda", dtype=torch.bfloat16)
            if self.precision == "fp16":
                return torch.amp.autocast("cuda", dtype=torch.float16)
        return contextlib.nullcontext()

    def _evaluate_validation(self) -> dict[str, float]:
        if self.val_loader is None or len(self.val_loader) == 0:
            return {}

        was_training = self.model.training
        self.model.eval()

        total_loss = 0.0
        total_acc = 0.0
        total_pos_sim = 0.0
        total_neg_sim = 0.0
        dim_totals: dict[str, float] = {}
        batches = 0

        try:
            with torch.no_grad():
                for batch in self.val_loader:
                    q_ids = batch["query_input_ids"].to(self.device, non_blocking=True)
                    q_mask = batch["query_attention_mask"].to(self.device, non_blocking=True)
                    p_ids = batch["pos_input_ids"].to(self.device, non_blocking=True)
                    p_mask = batch["pos_attention_mask"].to(self.device, non_blocking=True)
                    n_ids = batch["neg_input_ids"].to(self.device, non_blocking=True)
                    n_mask = batch["neg_attention_mask"].to(self.device, non_blocking=True)

                    with self._make_autocast_ctx():
                        q_emb = self.model(q_ids, q_mask, normalize_output=False)
                        p_emb = self.model(p_ids, p_mask, normalize_output=False)
                        n_emb = self.model(n_ids, n_mask, normalize_output=False)

                    loss, per_dim, stats = self.loss_fn.forward_with_breakdown(q_emb, p_emb, n_emb)
                    total_loss += float(loss.item())
                    total_acc += stats["in_batch_accuracy"]
                    total_pos_sim += stats["mean_pos_sim"]
                    total_neg_sim += stats["mean_neg_sim"]
                    for k, v in per_dim.items():
                        dim_totals[k] = dim_totals.get(k, 0.0) + v
                    batches += 1
        finally:
            if was_training:
                self.model.train()

        denom = max(1, batches)
        metrics = {
            "val_loss": round(total_loss / denom, 5),
            "val_in_batch_accuracy": round(total_acc / denom, 4),
            "val_mean_pos_sim": round(total_pos_sim / denom, 4),
            "val_mean_neg_sim": round(total_neg_sim / denom, 4),
        }
        for k, v in dim_totals.items():
            metrics[f"val_{k}"] = round(v / denom, 5)
        return metrics

    def _save_checkpoint(self, metadata: dict[str, Any]) -> None:
        self.model.save_artifact(self.output_dir, tokenizer=self.tokenizer, extra_metadata=metadata)
        if self.backup_dir is not None:
            self.backup_dir.mkdir(parents=True, exist_ok=True)
            shutil.copytree(self.output_dir, self.backup_dir, dirs_exist_ok=True)
            self.monitor.info(f"Synced checkpoint backup to {self.backup_dir}")

    def train(self, max_steps: int | None = None) -> dict[str, Any]:
        steps_per_epoch = max(1, len(self.train_loader))
        planned_total = self.epochs * steps_per_epoch
        total_steps = min(planned_total, max_steps) if max_steps is not None else planned_total
        warmup_steps = int(total_steps * self.warmup_ratio)

        scheduler = build_cosine_warmup_scheduler(
            self.optimizer,
            num_warmup_steps=warmup_steps,
            num_training_steps=total_steps,
        )

        self.monitor.info(
            f"Starting training: epochs={self.epochs}, steps_per_epoch={steps_per_epoch}, "
            f"total_steps={total_steps}, warmup_steps={warmup_steps}, grad_cache={self.use_grad_cache}"
        )

        global_step = 0
        best_val_loss = float("inf")
        initial_train_loss: float | None = None
        last_train_loss: float | None = None
        last_per_dim: dict[str, float] = {}
        last_stats: dict[str, float] = {}
        epoch_history: list[dict[str, Any]] = []

        self.model.train()
        stop_early = False

        for epoch in range(1, self.epochs + 1):
            epoch_loss_sum = 0.0
            epoch_steps = 0

            for batch in self.train_loader:
                if max_steps is not None and global_step >= max_steps:
                    stop_early = True
                    break

                step_t0 = time.perf_counter()
                self.optimizer.zero_grad(set_to_none=True)

                if self.use_grad_cache:
                    loss_val, per_dim, stats = grad_cache_step(
                        model=self.model,
                        batch=batch,
                        loss_fn=self.loss_fn,
                        chunk_size=self.grad_cache_chunk_size,
                        device=self.device,
                        autocast_ctx_factory=self._make_autocast_ctx,
                        scaler=self.scaler,
                    )
                else:
                    q_ids = batch["query_input_ids"].to(self.device, non_blocking=True)
                    q_mask = batch["query_attention_mask"].to(self.device, non_blocking=True)
                    p_ids = batch["pos_input_ids"].to(self.device, non_blocking=True)
                    p_mask = batch["pos_attention_mask"].to(self.device, non_blocking=True)
                    n_ids = batch["neg_input_ids"].to(self.device, non_blocking=True)
                    n_mask = batch["neg_attention_mask"].to(self.device, non_blocking=True)

                    with self._make_autocast_ctx():
                        q_emb = self.model(q_ids, q_mask, normalize_output=False)
                        p_emb = self.model(p_ids, p_mask, normalize_output=False)
                        n_emb = self.model(n_ids, n_mask, normalize_output=False)

                    loss, per_dim, stats = self.loss_fn.forward_with_breakdown(q_emb, p_emb, n_emb)
                    if self.scaler is not None and self.scaler.is_enabled():
                        self.scaler.scale(loss).backward()
                    else:
                        loss.backward()
                    loss_val = float(loss.detach().item())

                if self.scaler is not None and self.scaler.is_enabled():
                    self.scaler.unscale_(self.optimizer)
                    grad_norm = float(clip_grad_norm_(self.model.parameters(), self.max_grad_norm))
                    self.scaler.step(self.optimizer)
                    self.scaler.update()
                else:
                    grad_norm = float(clip_grad_norm_(self.model.parameters(), self.max_grad_norm))
                    self.optimizer.step()

                current_lr = float(self.optimizer.param_groups[0]["lr"])
                scheduler.step()
                global_step += 1
                epoch_steps += 1
                epoch_loss_sum += loss_val

                if initial_train_loss is None:
                    initial_train_loss = loss_val
                last_train_loss = loss_val
                last_per_dim = per_dim
                last_stats = stats

                step_dt = max(1e-6, time.perf_counter() - step_t0)
                batch_sz = int(batch["query_input_ids"].shape[0])
                samples_per_sec = round(batch_sz / step_dt, 2)

                if global_step == 1 or global_step % self.log_every_steps == 0 or global_step == total_steps:
                    dim_summary = " | ".join(
                        f"d{k.split('_')[-1]}={v:.3f}" for k, v in per_dim.items()
                    )
                    self.monitor.info(
                        f"Epoch {epoch}/{self.epochs} | Step {global_step}/{total_steps} | "
                        f"loss={loss_val:.4f} | acc={stats['in_batch_accuracy']:.2f} | "
                        f"lr={current_lr:.2e} | gnorm={grad_norm:.2f} | {dim_summary}"
                    )
                    self.monitor.log_metric(
                        step=global_step,
                        metrics={
                            "epoch": epoch,
                            "loss": round(loss_val, 5),
                            **{k: round(v, 5) for k, v in per_dim.items()},
                            **{k: round(v, 4) for k, v in stats.items()},
                            "lr": current_lr,
                            "grad_norm": round(grad_norm, 4),
                            "samples_per_sec": samples_per_sec,
                        },
                    )

            avg_epoch_loss = round(epoch_loss_sum / max(1, epoch_steps), 5)
            val_metrics = self._evaluate_validation()
            epoch_record = {"epoch": epoch, "train_loss_avg": avg_epoch_loss, **val_metrics}
            epoch_history.append(epoch_record)

            if val_metrics:
                self.monitor.info(
                    f"Epoch {epoch} summary | train_avg={avg_epoch_loss:.4f} | "
                    f"val_loss={val_metrics['val_loss']:.4f} | "
                    f"val_acc={val_metrics['val_in_batch_accuracy']:.4f}"
                )
                self.monitor.log_metric(step=global_step, metrics={"epoch_eval": True, **epoch_record})

                if val_metrics["val_loss"] < best_val_loss:
                    best_val_loss = val_metrics["val_loss"]
                    self._save_checkpoint(
                        {
                            "trained": True,
                            "run_id": self.monitor.run_id,
                            "epoch": epoch,
                            "global_step": global_step,
                            "best_val_loss": best_val_loss,
                        }
                    )
                    self.monitor.info(f"Saved new best checkpoint (val_loss={best_val_loss:.4f})")
            else:
                self._save_checkpoint(
                    {
                        "trained": True,
                        "run_id": self.monitor.run_id,
                        "epoch": epoch,
                        "global_step": global_step,
                    }
                )

            if stop_early:
                break

        summary = {
            "run_id": self.monitor.run_id,
            "global_step": global_step,
            "initial_train_loss": round(initial_train_loss or 0.0, 5),
            "final_train_loss": round(last_train_loss or 0.0, 5),
            "best_val_loss": round(best_val_loss, 5) if best_val_loss < float("inf") else None,
            "final_in_batch_accuracy": round(last_stats.get("in_batch_accuracy", 0.0), 4),
            "final_per_dim_losses": {k: round(v, 5) for k, v in last_per_dim.items()},
            "epoch_history": epoch_history,
        }
        self.output_dir.mkdir(parents=True, exist_ok=True)
        (self.output_dir / "training_summary.json").write_text(
            json.dumps(summary, indent=2), encoding="utf-8"
        )

        self.monitor.set_summary_metrics(
            {
                "global_step": global_step,
                "initial_train_loss": summary["initial_train_loss"],
                "final_train_loss": summary["final_train_loss"],
                "best_val_loss": summary["best_val_loss"],
                "final_in_batch_accuracy": summary["final_in_batch_accuracy"],
            }
        )
        epoch_rows = [
            "| Epoch | Train Avg Loss | Val Loss | Val Accuracy |",
            "| :--- | :--- | :--- | :--- |",
        ]
        for er in epoch_history:
            epoch_rows.append(
                f"| `{er['epoch']}` | `{er['train_loss_avg']}` | "
                f"`{er.get('val_loss', 'N/A')}` | `{er.get('val_in_batch_accuracy', 'N/A')}` |"
            )
        self.monitor.add_report_section("Epoch Training & Validation Progression", "\n".join(epoch_rows))
        return summary
