"""Dataset streaming, cleaning, BM25 hard-negative assembly, and held-out eval construction."""

from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any, Sequence

from datasets import load_dataset
from tqdm import tqdm

from embedlab.data.hard_negatives import (
    BM25HardNegativeMiner,
    jaccard_similarity,
    tokenize_for_bm25,
)


def write_jsonl(path: str | Path, records: Sequence[dict[str, Any]]) -> Path:
    target = Path(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("w", encoding="utf-8") as f:
        for rec in records:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
    return target


def read_jsonl(path: str | Path) -> list[dict[str, Any]]:
    target = Path(path)
    records: list[dict[str, Any]] = []
    with target.open("r", encoding="utf-8") as f:
        for line in f:
            stripped = line.strip()
            if stripped:
                records.append(json.loads(stripped))
    return records


def _clean_text(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    return " ".join(value.split()).strip()


def build_allnli_triplets(
    split: str,
    max_samples: int,
    seed: int = 42,
) -> list[dict[str, Any]]:
    """Stream clean (anchor, positive, negative) triplets from sentence-transformers/all-nli."""
    ds = load_dataset("sentence-transformers/all-nli", "triplet", split=split, streaming=True)
    triplets: list[dict[str, Any]] = []

    for row in ds:
        anchor = _clean_text(row.get("anchor"))
        positive = _clean_text(row.get("positive"))
        negative = _clean_text(row.get("negative"))
        if not anchor or not positive or not negative:
            continue
        if anchor == positive or positive == negative:
            continue
        triplets.append(
            {
                "query": anchor,
                "positive": positive,
                "negative": negative,
                "source": "allnli",
                "task_type": "symmetric",
            }
        )
        if len(triplets) >= max_samples:
            break

    rng = random.Random(seed)
    rng.shuffle(triplets)
    return triplets


def _iter_msmarco_valid_rows(split: str, skip_valid: int = 0):
    ds = load_dataset("microsoft/ms_marco", "v1.1", split=split, streaming=True)
    seen_valid = 0
    for row in ds:
        query = _clean_text(row.get("query"))
        passages_obj = row.get("passages") or {}
        texts = passages_obj.get("passage_text") or []
        selected_flags = passages_obj.get("is_selected") or []
        if not query or not texts or len(texts) != len(selected_flags):
            continue

        positives: list[str] = []
        unselected: list[str] = []
        all_passages: list[str] = []
        for raw_txt, flag in zip(texts, selected_flags):
            txt = _clean_text(raw_txt)
            if not txt:
                continue
            all_passages.append(txt)
            if int(flag) == 1:
                positives.append(txt)
            else:
                unselected.append(txt)

        if not positives:
            continue

        if seen_valid < skip_valid:
            seen_valid += 1
            continue
        seen_valid += 1
        yield query, positives, unselected, all_passages


def pick_hardest_row_negative(
    query: str,
    positives: Sequence[str],
    unselected: Sequence[str],
    max_jaccard_with_positive: float = 0.70,
) -> str | None:
    """Pick the highest query-overlap unselected passage that is not a false-negative clone."""
    if not unselected:
        return None
    query_norm = " ".join(query.strip().lower().split())
    pos_norms = {" ".join(p.strip().lower().split()) for p in positives if p.strip()}
    pos_token_sets = [set(tokenize_for_bm25(p)) for p in positives if p.strip()]
    query_tokens = set(tokenize_for_bm25(query))

    best_cand: str | None = None
    best_score = -1.0
    for cand in unselected:
        cand_norm = " ".join(cand.strip().lower().split())
        if not cand_norm or cand_norm == query_norm or cand_norm in pos_norms:
            continue
        cand_tokens = set(tokenize_for_bm25(cand))
        if any(
            jaccard_similarity(cand_tokens, p_set) >= max_jaccard_with_positive
            for p_set in pos_token_sets
        ):
            continue
        q_overlap = jaccard_similarity(cand_tokens, query_tokens)
        if q_overlap > best_score:
            best_score = q_overlap
            best_cand = cand
    return best_cand


def build_msmarco_triplets_with_bm25(
    split: str,
    max_samples: int,
    corpus_pool_size: int,
    skip_valid: int = 0,
    seed: int = 42,
    use_row_negatives_first: bool = True,
    logger: Any = None,
) -> list[dict[str, Any]]:
    """Build asymmetric MS MARCO triplets using row hard negatives with BM25 fallback."""
    rows: list[tuple[str, str, list[str], list[str]]] = []
    corpus_pool: list[str] = []
    seen_passages: set[str] = set()
    pool_cap = min(corpus_pool_size, 10000) if use_row_negatives_first else corpus_pool_size

    for query, positives, unselected, all_passages in _iter_msmarco_valid_rows(
        split=split, skip_valid=skip_valid
    ):
        rows.append((query, positives[0], positives, unselected))
        for p in all_passages:
            p_norm = p.lower()
            if p_norm not in seen_passages and len(corpus_pool) < pool_cap:
                seen_passages.add(p_norm)
                corpus_pool.append(p)
        if len(rows) >= max_samples and len(corpus_pool) >= min(pool_cap, max_samples * 2):
            break

    if logger:
        logger.info(
            f"MS MARCO ({split}): collected {len(rows)} rows and {len(corpus_pool)} pool passages "
            f"(use_row_negatives_first={use_row_negatives_first})."
        )

    miner: BM25HardNegativeMiner | None = None
    triplets: list[dict[str, Any]] = []
    row_hits = 0
    bm25_fallbacks = 0

    for query, pos, all_pos, unselected in tqdm(
        rows, desc=f"Hard-neg mining ({split})", disable=logger is None
    ):
        chosen_neg: str | None = None
        if use_row_negatives_first:
            chosen_neg = pick_hardest_row_negative(
                query=query,
                positives=all_pos,
                unselected=unselected,
                max_jaccard_with_positive=0.70,
            )
            if chosen_neg is not None:
                row_hits += 1

        if chosen_neg is None:
            if miner is None:
                miner = BM25HardNegativeMiner(corpus_pool)
            negs = miner.mine(
                query=query,
                positives=all_pos,
                top_k=25,
                max_jaccard_with_positive=0.70,
                num_negatives=1,
            )
            if negs:
                chosen_neg = negs[0]
                bm25_fallbacks += 1

        if chosen_neg is None:
            continue

        triplets.append(
            {
                "query": query,
                "positive": pos,
                "negative": chosen_neg,
                "source": "msmarco",
                "task_type": "asymmetric",
            }
        )

    if logger:
        logger.info(
            f"MS MARCO ({split}) complete: triplets={len(triplets)}, "
            f"row_hard_negs={row_hits}, bm25_fallbacks={bm25_fallbacks}"
        )

    rng = random.Random(seed)
    rng.shuffle(triplets)
    return triplets


def _build_curated_showcase() -> tuple[list[dict[str, str]], list[dict[str, Any]]]:
    topics = {
        "Astronomy": [
            "Jupiter is the largest planet in our solar system with a massive storm called the Great Red Spot.",
            "Stars generate energy in their cores by fusing hydrogen nuclei into helium under extreme pressure.",
            "The James Webb Space Telescope observes distant galaxies in infrared wavelengths.",
            "A solar eclipse occurs when the Moon passes directly between the Sun and Earth.",
            "Saturn's iconic rings are composed primarily of water ice particles and rocky debris.",
        ],
        "Cooking": [
            "Bring salted water to a rolling boil before dropping in spaghetti so the noodles cook evenly.",
            "Caramelizing onions slowly over low heat brings out their natural sweetness.",
            "Searing steak in a hot cast iron skillet creates a rich browned crust through the Maillard reaction.",
            "Resting bread dough allows gluten networks to relax so the loaf rises evenly in the oven.",
            "Fresh basil and garlic form the aromatic base of classic Italian pesto sauce.",
        ],
        "Medicine": [
            "Vaccines train the adaptive immune system to recognize pathogens without causing severe illness.",
            "Antibiotics target bacterial cell walls or protein synthesis and do not treat viral infections.",
            "Insulin helps cells absorb glucose from the bloodstream to maintain healthy blood sugar levels.",
            "Regular aerobic exercise strengthens the heart muscle and lowers resting blood pressure.",
            "Clinical trials test new therapies in randomized controlled groups to verify safety and efficacy.",
        ],
        "Programming": [
            "Hash tables provide constant average time lookups by mapping keys through a hash function.",
            "Binary search cuts a sorted array in half at every step to achieve logarithmic time complexity.",
            "Attention masked mean pooling averages real token vectors while ignoring padding positions.",
            "Unit tests catch regressions early by verifying small functions against expected invariants.",
            "Asynchronous programming lets a server handle concurrent network requests without blocking threads.",
        ],
        "Finance": [
            "Diversifying investments across asset classes helps reduce portfolio volatility during market downturns.",
            "Compound interest earns returns on both the original principal and previously accumulated interest.",
            "Central banks raise policy interest rates to cool inflation and slow excessive borrowing.",
            "A company's balance sheet reports assets, liabilities, and shareholders equity at a point in time.",
            "Index funds track a broad market benchmark with low management fees.",
        ],
        "Sports": [
            "Marathon runners build endurance through steady aerobic base mileage and proper hydration.",
            "In tennis, topspin forces the ball to dip sharply inside the baseline after crossing the net.",
            "A basketball zone defense assigns each player to protect a specific area of the court.",
            "Swimmers streamline their bodies off the wall to minimize hydrodynamic drag underwater.",
            "Cricket fast bowlers use seam positioning and wrist snap to swing the ball off the pitch.",
        ],
        "Climate": [
            "Greenhouse gases trap outgoing infrared radiation in the atmosphere and warm Earth's surface.",
            "Melting polar ice reduces surface albedo, causing oceans to absorb even more solar heat.",
            "Wetlands act as natural sponges that filter pollutants and buffer coastal storm surges.",
            "Solar photovoltaic panels convert sunlight directly into electrical current using semiconductors.",
            "Ocean currents redistribute equatorial heat toward higher latitudes around the globe.",
        ],
        "History": [
            "The printing press accelerated the spread of scientific ideas across Renaissance Europe.",
            "Ancient Silk Road trade routes connected East Asia and the Mediterranean for centuries.",
            "The Indus Valley Civilization engineered advanced urban drainage systems and standardized weights.",
            "The invention of the steam engine powered factories and railways during the Industrial Revolution.",
            "The Rosetta Stone enabled scholars to decipher Egyptian hieroglyphs through parallel scripts.",
        ],
    }

    sentences: list[dict[str, str]] = []
    idx = 0
    for topic, items in topics.items():
        for sent in items:
            sentences.append({"id": f"s_{idx:02d}", "topic": topic, "text": sent})
            idx += 1

    pairs = [
        # Strong paraphrases (expected HIGH similarity)
        {
            "category": "paraphrase",
            "text_a": "How can I boil pasta so it does not stick together?",
            "text_b": "Cook pasta in plenty of boiling salted water and stir during the first minute.",
            "expected": "high",
        },
        {
            "category": "paraphrase",
            "text_a": "Why do central banks increase interest rates?",
            "text_b": "Raising borrowing costs helps slow down inflation and cool an overheating economy.",
            "expected": "high",
        },
        {
            "category": "paraphrase",
            "text_a": "How do vaccines protect the human body?",
            "text_b": "Immunizations prepare the immune system to fight off specific germs before infection.",
            "expected": "high",
        },
        {
            "category": "paraphrase",
            "text_a": "What makes binary search so fast on sorted lists?",
            "text_b": "Eliminating half of the remaining sorted elements each step yields O(log n) lookup.",
            "expected": "high",
        },
        # Tricky hard negatives / negations (share keywords, different meaning -> expected LOWER)
        {
            "category": "hard_negative",
            "text_a": "How do I boil pasta properly on a stove?",
            "text_b": "Rinse white rice thoroughly before simmering it covered on a stove.",
            "expected": "low_to_medium",
        },
        {
            "category": "hard_negative",
            "text_a": "Antibiotics are effective against bacterial infections.",
            "text_b": "Antibiotics do not work against viral illnesses like the common cold.",
            "expected": "low_to_medium",
        },
        {
            "category": "hard_negative",
            "text_a": "The dog chased the cat across the quiet park.",
            "text_b": "The cat chased the dog across the quiet park.",
            "expected": "low_to_medium",
        },
        {
            "category": "hard_negative",
            "text_a": "Stock prices surged after the company beat earnings expectations.",
            "text_b": "Stock prices plunged after the company missed earnings expectations.",
            "expected": "low_to_medium",
        },
        # Completely unrelated (expected NEAR ZERO)
        {
            "category": "unrelated",
            "text_a": "I love eating hot chocolate cake after dinner.",
            "text_b": "The central bank announced a quarterly monetary policy update.",
            "expected": "near_zero",
        },
        {
            "category": "unrelated",
            "text_a": "Saturn's rings are made mostly of ice and dust.",
            "text_b": "Hash tables offer constant average lookup complexity.",
            "expected": "near_zero",
        },
        {
            "category": "unrelated",
            "text_a": "Wetlands buffer coastal cities against severe storm surges.",
            "text_b": "Cricket bowlers adjust seam angle to move the ball in the air.",
            "expected": "near_zero",
        },
        {
            "category": "unrelated",
            "text_a": "The Rosetta Stone unlocked Egyptian hieroglyphs.",
            "text_b": "Searing meat in a hot skillet triggers the Maillard reaction.",
            "expected": "near_zero",
        },
    ]
    return sentences, pairs


def build_eval_datasets(
    eval_dir: Path,
    num_retrieval_queries: int = 300,
    max_corpus_passages: int = 3000,
    seed: int = 42,
    logger: Any = None,
) -> dict[str, int]:
    """Create strictly held-out STS-B, MS MARCO retrieval, and curated showcase eval sets."""
    eval_dir.mkdir(parents=True, exist_ok=True)

    # 1. STS-Benchmark validation and test splits
    sts_counts: dict[str, int] = {}
    for split_name in ("validation", "test"):
        ds = load_dataset("sentence-transformers/stsb", split=split_name)
        records = []
        for row in ds:
            s1 = _clean_text(row.get("sentence1"))
            s2 = _clean_text(row.get("sentence2"))
            score = float(row["score"])
            if s1 and s2:
                records.append({"sentence1": s1, "sentence2": s2, "score": score})
        write_jsonl(eval_dir / f"stsb_{split_name}.jsonl", records)
        sts_counts[f"stsb_{split_name}"] = len(records)

    # 2. Held-out MS MARCO validation retrieval corpus + queries
    passage_to_id: dict[str, str] = {}
    corpus_records: list[dict[str, str]] = []
    query_records: list[dict[str, Any]] = []

    def _register_passage(txt: str) -> str:
        norm = txt.lower()
        if norm in passage_to_id:
            return passage_to_id[norm]
        doc_id = f"doc_{len(corpus_records):05d}"
        passage_to_id[norm] = doc_id
        corpus_records.append({"doc_id": doc_id, "text": txt})
        return doc_id

    for query, positives, _unselected, all_passages in _iter_msmarco_valid_rows(
        split="validation", skip_valid=0
    ):
        if len(query_records) < num_retrieval_queries:
            rel_ids = [_register_passage(p) for p in positives]
            for p in all_passages:
                if len(corpus_records) < max_corpus_passages:
                    _register_passage(p)
            query_records.append(
                {
                    "query_id": f"q_{len(query_records):04d}",
                    "query": query,
                    "relevant_doc_ids": sorted(set(rel_ids)),
                }
            )
        else:
            for p in all_passages:
                if len(corpus_records) < max_corpus_passages:
                    _register_passage(p)
        if len(query_records) >= num_retrieval_queries and len(corpus_records) >= max_corpus_passages:
            break

    write_jsonl(eval_dir / "retrieval_corpus.jsonl", corpus_records)
    write_jsonl(eval_dir / "retrieval_queries.jsonl", query_records)

    # 3. Curated showcase sentences & pairs for UI inspection
    showcase_sentences, showcase_pairs = _build_curated_showcase()
    write_jsonl(eval_dir / "showcase_sentences.jsonl", showcase_sentences)
    write_jsonl(eval_dir / "showcase_pairs.jsonl", showcase_pairs)

    if logger:
        logger.info(
            f"Eval sets built: stsb_test={sts_counts['stsb_test']}, "
            f"retrieval_queries={len(query_records)}, retrieval_corpus={len(corpus_records)}"
        )

    return {
        **sts_counts,
        "retrieval_queries": len(query_records),
        "retrieval_corpus": len(corpus_records),
        "showcase_sentences": len(showcase_sentences),
        "showcase_pairs": len(showcase_pairs),
    }


def prepare_datasets(
    mode: str,
    artifacts_data_dir: str | Path,
    seed: int = 42,
    force: bool = False,
    logger: Any = None,
) -> dict[str, Any]:
    """Build eval datasets plus either 'sanity' (2k train) or 'full' (125k train) splits."""
    if mode not in {"sanity", "full"}:
        raise ValueError(f"Unsupported mode '{mode}'. Expected 'sanity' or 'full'.")

    data_root = Path(artifacts_data_dir)
    eval_dir = data_root / "eval"
    num_eval_queries = 300

    eval_marker = eval_dir / "retrieval_queries.jsonl"
    if force or not eval_marker.exists():
        eval_stats = build_eval_datasets(
            eval_dir=eval_dir,
            num_retrieval_queries=num_eval_queries,
            max_corpus_passages=3000,
            seed=seed,
            logger=logger,
        )
    else:
        eval_stats = {
            "stsb_test": len(read_jsonl(eval_dir / "stsb_test.jsonl")),
            "retrieval_queries": len(read_jsonl(eval_dir / "retrieval_queries.jsonl")),
            "retrieval_corpus": len(read_jsonl(eval_dir / "retrieval_corpus.jsonl")),
        }

    split_dir = data_root / mode
    split_dir.mkdir(parents=True, exist_ok=True)

    if mode == "sanity":
        nli_train_n, marco_train_n, marco_pool_n = 1000, 1000, 8000
        nli_val_n, marco_val_n, marco_val_pool_n = 200, 200, 2000
    else:
        nli_train_n, marco_train_n, marco_pool_n = 50000, 75000, 50000
        nli_val_n, marco_val_n, marco_val_pool_n = 1000, 1000, 8000

    if logger:
        logger.info(
            f"Building '{mode}' training split: AllNLI={nli_train_n} + MS MARCO={marco_train_n}"
        )

    use_row_negatives = mode == "full"
    allnli_train = build_allnli_triplets("train", max_samples=nli_train_n, seed=seed)
    msmarco_train = build_msmarco_triplets_with_bm25(
        split="train",
        max_samples=marco_train_n,
        corpus_pool_size=marco_pool_n,
        skip_valid=0,
        seed=seed,
        use_row_negatives_first=use_row_negatives,
        logger=logger,
    )

    train_triplets = allnli_train + msmarco_train
    random.Random(seed).shuffle(train_triplets)

    # Validation triplets skip past held-out eval retrieval queries to guarantee zero leakage.
    allnli_val = build_allnli_triplets("dev", max_samples=nli_val_n, seed=seed + 1)
    msmarco_val = build_msmarco_triplets_with_bm25(
        split="validation",
        max_samples=marco_val_n,
        corpus_pool_size=marco_val_pool_n,
        skip_valid=num_eval_queries,
        seed=seed + 1,
        use_row_negatives_first=use_row_negatives,
        logger=logger,
    )
    val_triplets = allnli_val + msmarco_val
    random.Random(seed + 1).shuffle(val_triplets)

    write_jsonl(split_dir / "train_triplets.jsonl", train_triplets)
    write_jsonl(split_dir / "val_triplets.jsonl", val_triplets)

    return {
        "mode": mode,
        "train_count": len(train_triplets),
        "train_allnli": len(allnli_train),
        "train_msmarco": len(msmarco_train),
        "val_count": len(val_triplets),
        "eval_stats": eval_stats,
        "sample_allnli": allnli_train[0] if allnli_train else None,
        "sample_msmarco": msmarco_train[0] if msmarco_train else None,
    }
