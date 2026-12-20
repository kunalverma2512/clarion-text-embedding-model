"""PyTorch Dataset for prefix-formatted (query, positive, negative) triplets."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from torch.utils.data import Dataset

from embedlab.data.downloader import read_jsonl


def _apply_prefix(text: str, prefix: str) -> str:
    if prefix and not text.startswith(prefix):
        return f"{prefix}{text}"
    return text


class TripletDataset(Dataset):
    """Loads JSONL triplets and applies asymmetric task prefixes."""

    def __init__(
        self,
        jsonl_path: str | Path,
        query_prefix: str = "query: ",
        passage_prefix: str = "passage: ",
    ) -> None:
        self.records: list[dict[str, Any]] = read_jsonl(jsonl_path)
        if not self.records:
            raise ValueError(f"TripletDataset found 0 records in {jsonl_path}")
        self.query_prefix = query_prefix
        self.passage_prefix = passage_prefix

    def __len__(self) -> int:
        return len(self.records)

    def __getitem__(self, index: int) -> dict[str, str]:
        rec = self.records[index]
        return {
            "query": _apply_prefix(rec["query"], self.query_prefix),
            "positive": _apply_prefix(rec["positive"], self.passage_prefix),
            "negative": _apply_prefix(rec["negative"], self.passage_prefix),
        }
