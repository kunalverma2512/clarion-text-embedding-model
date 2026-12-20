"""Unit tests for scheduler, AdamW grouping, GradCache exactness, and ContrastiveTrainer."""

from __future__ import annotations

import copy
import json

import torch
from torch.utils.data import DataLoader
from transformers import ModernBertConfig, ModernBertModel

from embedlab.data import TripletCollator, TripletDataset, write_jsonl
from embedlab.losses import InfoNCELoss, MatryoshkaLoss
from embedlab.model import ModernBERTEmbedder
from embedlab.training import (
    ContrastiveTrainer,
    build_adamw_optimizer,
    build_cosine_warmup_scheduler,
    grad_cache_step,
)
from embedlab.utils import RunMonitor


class _DummyTokenizer:
    """Minimal word-to-ID tokenizer for offline training tests."""

    def __call__(
        self,
        texts,
        padding=True,
        truncation=True,
        max_length=32,
        return_tensors="pt",
    ):
        encoded = []
        for t in texts:
            toks = [3 + (abs(hash(w)) % 200) for w in t.split()][: max_length - 2]
            encoded.append([1, *toks, 2])
        max_len = max(len(s) for s in encoded) if padding else len(encoded[0])
        ids, masks = [], []
        for s in encoded:
            pad_n = max_len - len(s)
            ids.append(s + [0] * pad_n)
            masks.append([1] * len(s) + [0] * pad_n)
        return {
            "input_ids": torch.tensor(ids, dtype=torch.long),
            "attention_mask": torch.tensor(masks, dtype=torch.long),
        }

    def save_pretrained(self, save_dir: str) -> None:
        from pathlib import Path

        Path(save_dir).mkdir(parents=True, exist_ok=True)
        (Path(save_dir) / "dummy_tokenizer.json").write_text("{}", encoding="utf-8")


def _tiny_modernbert_config() -> ModernBertConfig:
    return ModernBertConfig(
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


def test_cosine_warmup_scheduler_profile() -> None:
    param = torch.nn.Parameter(torch.ones(2, 2))
    opt = torch.optim.SGD([param], lr=0.1)
    sched = build_cosine_warmup_scheduler(opt, num_warmup_steps=4, num_training_steps=10)

    lrs = []
    for _ in range(10):
        lrs.append(opt.param_groups[0]["lr"])
        opt.step()
        sched.step()

    # Warmup climbs linearly across steps 1..4 to peak 0.1, then decays cleanly to 0 on step 10.
    assert lrs[0] < lrs[1] < lrs[2] < lrs[3]
    assert abs(lrs[3] - 0.1) < 1e-6
    assert lrs[4] < lrs[3]
    assert lrs[-1] < 1e-7


def test_adamw_param_groups_exclude_bias_and_norms() -> None:
    backbone = ModernBertModel(_tiny_modernbert_config())
    model = ModernBERTEmbedder.from_backbone(backbone, "tiny", matryoshka_dims=[64, 32])
    opt = build_adamw_optimizer(model, lr=2e-5, weight_decay=0.05)

    assert len(opt.param_groups) == 2
    assert opt.param_groups[0]["weight_decay"] == 0.05
    assert opt.param_groups[1]["weight_decay"] == 0.0
    assert len(opt.param_groups[0]["params"]) > 0
    assert len(opt.param_groups[1]["params"]) > 0


def test_grad_cache_matches_standard_backprop_exactly() -> None:
    torch.manual_seed(42)
    backbone = ModernBertModel(_tiny_modernbert_config())
    model_std = ModernBERTEmbedder.from_backbone(backbone, "tiny", matryoshka_dims=[64, 32, 16])
    model_gc = copy.deepcopy(model_std)
    model_std.eval()
    model_gc.eval()

    loss_fn = MatryoshkaLoss(InfoNCELoss(temperature=0.05), matryoshka_dims=[64, 32, 16])

    batch = {
        "query_input_ids": torch.randint(3, 250, (6, 8)),
        "query_attention_mask": torch.ones((6, 8), dtype=torch.long),
        "pos_input_ids": torch.randint(3, 250, (6, 7)),
        "pos_attention_mask": torch.ones((6, 7), dtype=torch.long),
        "neg_input_ids": torch.randint(3, 250, (6, 9)),
        "neg_attention_mask": torch.ones((6, 9), dtype=torch.long),
    }

    # Standard full-batch forward + backward
    model_std.zero_grad()
    q_emb = model_std(batch["query_input_ids"], batch["query_attention_mask"], normalize_output=False)
    p_emb = model_std(batch["pos_input_ids"], batch["pos_attention_mask"], normalize_output=False)
    n_emb = model_std(batch["neg_input_ids"], batch["neg_attention_mask"], normalize_output=False)
    std_loss = loss_fn(q_emb, p_emb, n_emb)
    std_loss.backward()

    # Two-pass GradCache with chunk_size=2
    import contextlib

    model_gc.zero_grad()
    gc_loss_val, _, _ = grad_cache_step(
        model=model_gc,
        batch=batch,
        loss_fn=loss_fn,
        chunk_size=2,
        device=torch.device("cpu"),
        autocast_ctx_factory=contextlib.nullcontext,
        scaler=None,
    )

    assert abs(float(std_loss.item()) - gc_loss_val) < 1e-5

    for (name_a, p_a), (name_b, p_b) in zip(
        model_std.named_parameters(), model_gc.named_parameters()
    ):
        assert name_a == name_b
        if p_a.grad is None and p_b.grad is None:
            continue
        assert p_a.grad is not None and p_b.grad is not None
        assert torch.allclose(p_a.grad, p_b.grad, atol=1e-4), f"Grad mismatch on {name_a}"


def test_contrastive_trainer_smoke_run(tmp_path) -> None:
    torch.manual_seed(9)
    train_path = tmp_path / "train.jsonl"
    val_path = tmp_path / "val.jsonl"
    records = [
        {
            "query": f"query sentence number {i}",
            "positive": f"matching passage number {i}",
            "negative": f"unrelated passage {i + 50}",
        }
        for i in range(12)
    ]
    write_jsonl(train_path, records)
    write_jsonl(val_path, records[:4])

    tokenizer = _DummyTokenizer()
    train_ds = TripletDataset(train_path)
    val_ds = TripletDataset(val_path)
    collator = TripletCollator(tokenizer=tokenizer, max_length=24)

    for use_gc in (False, True):
        backbone = ModernBertModel(_tiny_modernbert_config())
        model = ModernBERTEmbedder.from_backbone(backbone, "tiny", matryoshka_dims=[64, 32])
        loss_fn = MatryoshkaLoss(InfoNCELoss(temperature=0.05), matryoshka_dims=[64, 32])
        train_loader = DataLoader(train_ds, batch_size=4, shuffle=True, drop_last=True, collate_fn=collator)
        val_loader = DataLoader(val_ds, batch_size=4, shuffle=False, collate_fn=collator)

        out_dir = tmp_path / f"ckpt_gc_{use_gc}"
        cfg = {
            "epochs": 1,
            "learning_rate": 1e-4,
            "warmup_ratio": 0.2,
            "weight_decay": 0.01,
            "max_grad_norm": 1.0,
            "precision": "fp32",
            "grad_cache": use_gc,
            "grad_cache_chunk_size": 2,
            "log_every_steps": 1,
        }
        with RunMonitor(
            stage=f"smoke_gc_{use_gc}",
            monitoring_root=tmp_path / "monitoring",
            config=cfg,
            device=torch.device("cpu"),
        ) as monitor:
            trainer = ContrastiveTrainer(
                model=model,
                tokenizer=tokenizer,
                loss_fn=loss_fn,
                train_loader=train_loader,
                val_loader=val_loader,
                config=cfg,
                device=torch.device("cpu"),
                monitor=monitor,
                output_dir=out_dir,
            )
            summary = trainer.train()

        assert summary["global_step"] == 3
        assert (out_dir / "manifest.json").is_file()
        assert (out_dir / "model.safetensors").is_file()
        assert (out_dir / "training_summary.json").is_file()
        saved_summary = json.loads((out_dir / "training_summary.json").read_text(encoding="utf-8"))
        assert saved_summary["best_val_loss"] is not None
