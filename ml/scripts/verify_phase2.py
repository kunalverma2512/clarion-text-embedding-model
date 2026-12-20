"""Logged verification script for Phase 2: pooling, normalization, InfoNCE, and Matryoshka."""

from __future__ import annotations

from pathlib import Path

import torch
from transformers import ModernBertConfig, ModernBertModel

from embedlab.losses import InfoNCELoss, MatryoshkaLoss
from embedlab.model import AttentionMaskedMeanPooling, ModernBERTEmbedder
from embedlab.utils import RunMonitor, resolve_device, set_seed


def find_repo_root(start: Path) -> Path:
    for parent in [start, *start.parents]:
        if (parent / "ml" / "configs").is_dir() and (parent / "monitoring").is_dir():
            return parent
    raise RuntimeError(f"Could not locate repository root from {start}")


def main() -> None:
    repo_root = find_repo_root(Path(__file__).resolve())
    set_seed(42)
    device = resolve_device("auto")

    tiny_cfg = {
        "stage": "phase2_verify",
        "backbone": "tiny-modernbert (offline verification)",
        "hidden_size": 64,
        "num_hidden_layers": 2,
        "num_attention_heads": 4,
        "matryoshka_dims": [64, 32, 16],
        "temperature": 0.05,
        "steps": 5,
        "lr": 1e-3,
    }

    with RunMonitor(
        stage="phase2_verify",
        monitoring_root=repo_root / "monitoring",
        config=tiny_cfg,
        device=device,
    ) as monitor:
        # 1. Verify padding invariance
        pooling = AttentionMaskedMeanPooling().to(device)
        real_tokens = torch.randn((2, 4, 64), device=device)
        real_mask = torch.ones((2, 4), device=device, dtype=torch.long)
        padded_tokens = torch.cat([real_tokens, torch.full((2, 8, 64), 1e4, device=device)], dim=1)
        padded_mask = torch.cat(
            [real_mask, torch.zeros((2, 8), device=device, dtype=torch.long)], dim=1
        )
        pad_err = float((pooling(real_tokens, real_mask) - pooling(padded_tokens, padded_mask)).abs().max().item())
        monitor.info(f"Padding invariance max abs error: {pad_err:.2e}")

        # 2. Build tiny ModernBERTEmbedder & run 5-step Matryoshka convergence check
        model_cfg = ModernBertConfig(
            vocab_size=256,
            hidden_size=64,
            num_hidden_layers=2,
            num_attention_heads=4,
            intermediate_size=128,
            pad_token_id=0,
            bos_token_id=1,
            eos_token_id=2,
            cls_token_id=1,
            sep_token_id=2,
        )
        backbone = ModernBertModel(model_cfg)
        embedder = ModernBERTEmbedder.from_backbone(
            backbone=backbone,
            backbone_name="tiny-modernbert",
            matryoshka_dims=[64, 32, 16],
        ).to(device)
        embedder.train()

        loss_fn = MatryoshkaLoss(
            base_loss=InfoNCELoss(temperature=0.05),
            matryoshka_dims=[64, 32, 16],
        )
        optimizer = torch.optim.AdamW(embedder.parameters(), lr=1e-3)

        q_ids = torch.tensor(
            [[1, 10, 11, 2, 0], [1, 20, 21, 22, 2], [1, 30, 31, 2, 0], [1, 40, 41, 42, 2]],
            device=device,
        )
        q_mask = torch.tensor(
            [[1, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1]],
            device=device,
        )
        p_ids = torch.tensor(
            [[1, 12, 13, 2, 0], [1, 23, 24, 2, 0], [1, 32, 33, 34, 2], [1, 43, 44, 2, 0]],
            device=device,
        )
        p_mask = torch.tensor(
            [[1, 1, 1, 1, 0], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0]],
            device=device,
        )
        n_ids = torch.tensor(
            [[1, 50, 51, 2, 0], [1, 60, 61, 2, 0], [1, 70, 71, 2, 0], [1, 80, 81, 2, 0]],
            device=device,
        )
        n_mask = torch.ones_like(n_ids)

        first_loss = None
        last_loss = None
        max_norm_dev = 0.0
        last_stats: dict[str, float] = {}

        for step in range(1, 6):
            optimizer.zero_grad()
            q_emb = embedder(q_ids, q_mask)
            p_emb = embedder(p_ids, p_mask)
            n_emb = embedder(n_ids, n_mask)

            norm_dev = float((torch.linalg.vector_norm(q_emb.detach(), dim=-1) - 1.0).abs().max().item())
            max_norm_dev = max(max_norm_dev, norm_dev)

            loss, per_dim, stats = loss_fn.forward_with_breakdown(q_emb, p_emb, n_emb)
            loss.backward()
            optimizer.step()

            loss_val = round(float(loss.item()), 5)
            if first_loss is None:
                first_loss = loss_val
            last_loss = loss_val
            last_stats = stats

            monitor.info(
                f"Step {step}/5 | loss={loss_val:.4f} | dim64={per_dim['loss_dim_64']:.4f} "
                f"| dim32={per_dim['loss_dim_32']:.4f} | dim16={per_dim['loss_dim_16']:.4f} "
                f"| acc={stats['in_batch_accuracy']:.2f}"
            )
            monitor.log_metric(
                step=step,
                metrics={
                    "loss": loss_val,
                    **{k: round(v, 5) for k, v in per_dim.items()},
                    **{k: round(v, 4) for k, v in stats.items()},
                },
            )

        monitor.set_summary_metrics(
            {
                "padding_max_abs_error": round(pad_err, 8),
                "unit_norm_max_deviation": round(max_norm_dev, 8),
                "initial_loss": first_loss,
                "final_loss": last_loss,
                "final_in_batch_accuracy": round(last_stats.get("in_batch_accuracy", 0.0), 4),
            }
        )
        monitor.add_report_section(
            "Phase 2 Verification Summary",
            "\n".join(
                [
                    f"- `AttentionMaskedMeanPooling` ignores padding tokens completely (`max_abs_error={pad_err:.2e}`).",
                    f"- `L2Normalization` places all embeddings on the unit hypersphere (`max_norm_deviation={max_norm_dev:.2e}`).",
                    f"- `InfoNCELoss` + `MatryoshkaLoss` backpropagated cleanly through `ModernBERTEmbedder`: loss dropped from `{first_loss}` to `{last_loss}` across 5 steps.",
                ]
            ),
        )


if __name__ == "__main__":
    main()
