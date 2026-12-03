"""Misión 5: dobles de prueba para el notificador (mock y stub)."""

import pytest

from app.service import RutasService, ValidationError
from tests.fakes import MemoryRepository

DATOS = {"nombre_ruta": " Ruta Escolar 1 ", "vehiculo_ruta": "Bus 20", "numero_ruta": 7}


@pytest.fixture
def repositorio():
    return MemoryRepository()


def test_avisa_una_sola_vez_con_el_registro_guardado(mocker, repositorio):
    # Arrange: mock para verificar la interacción
    notificador = mocker.Mock()
    service = RutasService(repositorio, notificador)
    # Act
    creada = service.create(DATOS)
    # Assert: una vez, con el registro guardado (con id y textos limpios)
    notificador.ruta_created.assert_called_once_with(creada)
    assert creada == repositorio.find_by_id(creada["id"])
    assert notificador.ruta_created.call_args.args[0]["nombre_ruta"] == "Ruta Escolar 1"
    assert "id" in notificador.ruta_created.call_args.args[0]


def test_cada_creacion_avisa_una_vez(mocker, repositorio):
    notificador = mocker.Mock()
    service = RutasService(repositorio, notificador)
    primera = service.create(DATOS)
    segunda = service.create({**DATOS, "numero_ruta": 8})
    assert notificador.ruta_created.call_args_list == [mocker.call(primera), mocker.call(segunda)]


def test_no_avisa_si_la_validacion_falla(mocker, repositorio):
    notificador = mocker.Mock()
    service = RutasService(repositorio, notificador)
    with pytest.raises(ValidationError):
        service.create({**DATOS, "numero_ruta": 1001})
    notificador.ruta_created.assert_not_called()


def test_si_el_notificador_falla_el_registro_se_guarda_igual(mocker, repositorio):
    # Arrange: stub que lanza un error
    notificador = mocker.Mock()
    notificador.ruta_created.side_effect = RuntimeError("caído")
    service = RutasService(repositorio, notificador)
    # Act: no debe propagar el error
    creada = service.create(DATOS)
    # Assert
    assert creada["nombre_ruta"] == "Ruta Escolar 1"
    assert repositorio.find_by_id(creada["id"]) == creada
    notificador.ruta_created.assert_called_once_with(creada)


def test_el_api_responde_201_aunque_el_notificador_falle(client, notifier, repo):
    notifier.ruta_created.side_effect = RuntimeError("caído")
    res = client.post("/api/rutas", json=DATOS)
    assert res.status_code == 201
    assert repo.find_by_id(res.json()["id"]) == res.json()
    notifier.ruta_created.assert_called_once_with(res.json())
