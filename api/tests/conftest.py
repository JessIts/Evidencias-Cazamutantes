"""Fixtures compartidas por los tests del backend (sin BD)."""

import pytest
from fastapi.testclient import TestClient

from app.main import app, get_notifier, get_repository
from tests.fakes import MemoryRepository


@pytest.fixture
def repo():
    # Repositorio en memoria con dos rutas conocidas
    return MemoryRepository(
        [
            {"id": 1, "nombre_ruta": "Ruta Norte", "vehiculo_ruta": "Bus 12", "numero_ruta": 5},
            {"id": 2, "nombre_ruta": "Ruta Sur", "vehiculo_ruta": "Buseta 3", "numero_ruta": 1000},
        ]
    )


@pytest.fixture
def notifier(mocker):
    return mocker.Mock()


@pytest.fixture
def client(repo, notifier):
    app.dependency_overrides[get_repository] = lambda: repo
    app.dependency_overrides[get_notifier] = lambda: notifier
    yield TestClient(app)
    app.dependency_overrides.clear()
