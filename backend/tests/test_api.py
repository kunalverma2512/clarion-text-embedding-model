"""FastAPI backend tests for Showcase Mode, lazy model loading, and v1 inference routes."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def test_showcase_mode_when_live_inference_disabled() -> None:
    app = create_app(Settings(live_inference_enabled=False))
    client = TestClient(app)

    health = client.get("/api/v1/health")
    assert health.status_code == 200
    h_data = health.json()
    assert h_data["status"] == "ok"
    assert h_data["mode"] == "showcase_only"
    assert h_data["live_inference_enabled"] is False
    assert h_data["trained_model_loaded"] is False
    assert h_data["baseline_model_loaded"] is False
    assert h_data["trained_manifest"]["trained"] is True

    benchmarks = client.get("/api/v1/benchmarks")
    assert benchmarks.status_code == 200
    b_data = benchmarks.json()
    assert b_data["baseline"]["headline"]["sts_spearman"] > 0.4
    assert b_data["trained"]["headline"]["sts_spearman"] > 0.7
    assert b_data["trained"]["headline"]["recall@10"] > 0.9
    assert len(b_data["headline_comparison"]) == 9
    assert len(b_data["showcase_pairs_comparison"]) == 12

    runs_resp = client.get("/api/v1/monitoring/runs")
    assert runs_resp.status_code == 200
    runs_data = runs_resp.json()
    assert runs_data["total_runs"] >= 10

    a100_detail = client.get("/api/v1/monitoring/runs/20261217_075348_train_full_colab_a100")
    assert a100_detail.status_code == 200
    detail_json = a100_detail.json()
    assert detail_json["stage"] == "train_full_colab_a100"
    assert len(detail_json["metrics_series"]) > 50
    assert "train_full_colab_a100" in detail_json["summary_report_md"]

    proj_resp = client.post(
        "/api/v1/geometry/project-2d",
        json={"source": "showcase_before_after", "dim": 64},
    )
    assert proj_resp.status_code == 200
    proj_data = proj_resp.json()
    assert len(proj_data["baseline_points"]) == 40
    assert len(proj_data["trained_points"]) == 40

    # All live inference routes must return 503 and NEVER load the PyTorch model.
    assert client.post("/api/v1/embed", json={"texts": ["hello"]}).status_code == 503
    assert (
        client.post(
            "/api/v1/compare",
            json={"text_a": "hello", "text_b": "world"},
        ).status_code
        == 503
    )
    assert client.post("/api/v1/search", json={"query": "hello"}).status_code == 503
    assert client.post("/api/v1/inspect", json={"text": "hello"}).status_code == 503
    assert app.state.model_service.trained_loaded is False


def test_monitoring_run_id_validation_blocks_path_traversal() -> None:
    app = create_app(Settings(live_inference_enabled=False))
    client = TestClient(app)

    bad_resp = client.get("/api/v1/monitoring/runs/bad..run")
    assert bad_resp.status_code == 400

    missing_resp = client.get("/api/v1/monitoring/runs/20990101_000000_does_not_exist")
    assert missing_resp.status_code == 404


def test_live_inference_endpoints_with_v1_trained() -> None:
    app = create_app(
        Settings(
            live_inference_enabled=True,
            allow_baseline_on_demand=False,
            lazy_load_model=True,
        )
    )
    client = TestClient(app)

    # Confirm lazy loading: model is still unloaded immediately after app creation.
    assert app.state.model_service.trained_loaded is False

    # 1. Embed at 768 and 64 dims
    emb_768 = client.post(
        "/api/v1/embed",
        json={"texts": ["How do vaccines work?"], "mode": "query", "dim": 768},
    )
    assert emb_768.status_code == 200
    assert len(emb_768.json()["embeddings"][0]) == 768
    assert abs(emb_768.json()["norms"][0] - 1.0) < 1e-4
    assert app.state.model_service.trained_loaded is True

    emb_64 = client.post(
        "/api/v1/embed",
        json={"texts": ["How do vaccines work?"], "mode": "query", "dim": 64},
    )
    assert emb_64.status_code == 200
    assert len(emb_64.json()["embeddings"][0]) == 64
    assert abs(emb_64.json()["norms"][0] - 1.0) < 1e-4

    # 2. Compare paraphrase vs unrelated across Matryoshka dims
    cmp_para = client.post(
        "/api/v1/compare",
        json={
            "text_a": "How do vaccines protect the human body?",
            "text_b": "Immunizations train the immune system to fight infections.",
            "dim": 768,
            "include_baseline": False,
        },
    )
    cmp_unrel = client.post(
        "/api/v1/compare",
        json={
            "text_a": "How do vaccines protect the human body?",
            "text_b": "Central banks raise policy interest rates to cool inflation.",
            "dim": 768,
            "include_baseline": False,
        },
    )
    assert cmp_para.status_code == 200 and cmp_unrel.status_code == 200
    para_json = cmp_para.json()
    assert para_json["trained_cosine"] > cmp_unrel.json()["trained_cosine"]
    assert set(para_json["matryoshka_curve"].keys()) == {"768", "512", "256", "128", "64"}

    # 3. Semantic search at 128 dims (6x Matryoshka compression)
    search_resp = client.post(
        "/api/v1/search",
        json={
            "query": "How do vaccines protect the body from disease?",
            "dim": 128,
            "top_k": 3,
        },
    )
    assert search_resp.status_code == 200
    s_json = search_resp.json()
    assert s_json["storage_savings_ratio"] == 6.0
    assert len(s_json["results"]) == 3
    assert s_json["results"][0]["topic"] == "Medicine"

    # 4. Token & pooling microscope
    inspect_resp = client.post(
        "/api/v1/inspect",
        json={"text": "Attention masked mean pooling", "mode": "query", "max_length": 64},
    )
    assert inspect_resp.status_code == 200
    insp = inspect_resp.json()
    assert insp["formatted_text"] == "query: Attention masked mean pooling"
    assert insp["real_token_count"] == len(insp["tokens"])
    assert insp["padding_token_count"] == 0
    assert insp["embedding_dim"] == 768
    assert abs(insp["embedding_norm"] - 1.0) < 1e-4

    # 5. Live 2D PCA projection of custom sentences
    live_proj = client.post(
        "/api/v1/geometry/project-2d",
        json={
            "source": "custom_live",
            "dim": 256,
            "texts": [
                "Boiling salted water cooks pasta evenly.",
                "Simmering onions slowly releases natural sweetness.",
                "Stars fuse hydrogen into helium.",
                "Telescopes capture infrared light from galaxies.",
            ],
            "topics": ["Cooking", "Cooking", "Astronomy", "Astronomy"],
        },
    )
    assert live_proj.status_code == 200
    assert len(live_proj.json()["trained_points"]) == 4
