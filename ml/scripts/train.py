"""Train ModernBERTEmbedder using Matryoshka InfoNCE loss and optional GradCache."""

from __future__ import annotations

import argparse
from pathlib import Path

from torch.utils.data import DataLoader
from transformers import AutoTokenizer
import yaml

from embedlab.data import TripletCollator, TripletDataset
from embedlab.losses import InfoNCELoss, MatryoshkaLoss
from embedlab.model import ModernBERTEmbedder
from embedlab.training import ContrastiveTrainer
from embedlab.utils import RunMonitor, resolve_device, set_seed


def find_repo_root(start: Path) -> Path:
    for parent in [start, *start.parents]:
        if (parent / "ml" / "configs").is_dir() and (parent / "monitoring").is_dir():
            return parent
    raise RuntimeError(f"Could not locate repository root from {start}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Train ModernBERT text embedding model.")
    parser.add_argument("--config", default="ml/configs/sanity_m4.yaml")
    parser.add_argument("--device", default="auto")
    parser.add_argument("--max-steps", type=int, default=None)
    parser.add_argument("--backup-dir", type=str, default=None)
    args = parser.parse_args()

    repo_root = find_repo_root(Path(__file__).resolve())
    with (repo_root / args.config).open("r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    seed = int(cfg.get("seed", 42))
    set_seed(seed)
    device = resolve_device(args.device)

    data_dir = repo_root / cfg["data_dir"]
    output_dir = repo_root / cfg["output_dir"]
    run_stage = str(cfg.get("run_name", "train"))

    with RunMonitor(
        stage=run_stage,
        monitoring_root=repo_root / "monitoring",
        config=cfg,
        device=device,
    ) as monitor:
        backbone_name = cfg["backbone"]
        monitor.info(f"Loading tokenizer and backbone '{backbone_name}'...")
        tokenizer = AutoTokenizer.from_pretrained(backbone_name)
        model = ModernBERTEmbedder.from_pretrained(
            backbone_name,
            query_prefix=cfg["query_prefix"],
            passage_prefix=cfg["passage_prefix"],
            matryoshka_dims=cfg["matryoshka_dims"],
        ).to(device)

        train_ds = TripletDataset(
            data_dir / "train_triplets.jsonl",
            query_prefix=cfg["query_prefix"],
            passage_prefix=cfg["passage_prefix"],
        )
        val_path = data_dir / "val_triplets.jsonl"
        val_ds = (
            TripletDataset(
                val_path,
                query_prefix=cfg["query_prefix"],
                passage_prefix=cfg["passage_prefix"],
            )
            if val_path.exists()
            else None
        )

        collator = TripletCollator(tokenizer=tokenizer, max_length=int(cfg["max_length"]))
        batch_size = int(cfg["batch_size"])
        train_loader = DataLoader(
            train_ds,
            batch_size=batch_size,
            shuffle=True,
            drop_last=len(train_ds) >= batch_size,
            collate_fn=collator,
            pin_memory=(device.type == "cuda"),
        )
        val_loader = (
            DataLoader(
                val_ds,
                batch_size=min(batch_size, 32),
                shuffle=False,
                drop_last=False,
                collate_fn=collator,
                pin_memory=(device.type == "cuda"),
            )
            if val_ds is not None
            else None
        )

        base_loss = InfoNCELoss(temperature=float(cfg["temperature"]))
        loss_fn = MatryoshkaLoss(
            base_loss=base_loss,
            matryoshka_dims=cfg["matryoshka_dims"],
        )

        monitor.info(
            f"Dataset loaded: train={len(train_ds)} triplets, "
            f"val={len(val_ds) if val_ds is not None else 0} triplets, batch_size={batch_size}"
        )

        trainer = ContrastiveTrainer(
            model=model,
            tokenizer=tokenizer,
            loss_fn=loss_fn,
            train_loader=train_loader,
            val_loader=val_loader,
            config=cfg,
            device=device,
            monitor=monitor,
            output_dir=output_dir,
            backup_dir=args.backup_dir,
        )
        trainer.train(max_steps=args.max_steps)


if __name__ == "__main__":
    main()
