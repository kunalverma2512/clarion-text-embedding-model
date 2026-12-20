PYTHON311 := /opt/homebrew/bin/python3.11
VENV_DIR := .venv
PYTHON := $(VENV_DIR)/bin/python
PIP := $(VENV_DIR)/bin/pip
PYTEST := $(VENV_DIR)/bin/pytest

.PHONY: venv install-ml install-backend check-env test-ml test-backend sanity pack-colab api ui clean

venv:
	$(PYTHON311) -m venv $(VENV_DIR)
	$(PIP) install --upgrade pip

install-ml:
	$(PIP) install -e "./ml[dev]"

install-backend:
	$(PIP) install -e "./backend[dev]"

check-env:
	$(PYTHON) ml/scripts/check_env.py

test-ml:
	$(PYTEST) ml/tests -v

test-backend:
	$(PYTEST) backend/tests -v

sanity:
	$(PYTHON) ml/scripts/train.py --config ml/configs/sanity_m4.yaml

pack-colab:
	$(PYTHON) ml/scripts/package_for_colab.py

api:
	$(VENV_DIR)/bin/uvicorn app.main:app --app-dir backend --reload --port 8000

ui:
	cd frontend && npm run dev

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type d -name ".pytest_cache" -exec rm -rf {} +
