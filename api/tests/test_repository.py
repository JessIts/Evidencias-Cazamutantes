"""Misión 6: integración del SqlRepository contra PostgreSQL real.

Cada test crea sus propios datos (valores únicos) y solo verifica los suyos:
la tabla la comparten los E2E y el mutante fantasma.
"""

import time
import uuid

import pytest
from sqlalchemy.orm import Session

from app.repository import SqlRepository, get_engine

ID_INEXISTENTE = 2_000_000_000


def unico(prefijo):
    return f"{prefijo} {time.time_ns()} {uuid.uuid4().hex[:6]}"


def nueva_ruta(**cambios):
    return {"nombre_ruta": unico("Int"), "vehiculo_ruta": unico("Veh"), "numero_ruta": 321, **cambios}


@pytest.fixture
def repository():
    with Session(get_engine()) as session:
        yield SqlRepository(session)


def en_otra_sesion():
    # Lee con una sesión nueva: solo ve lo que realmente quedó confirmado (commit) en la BD
    return Session(get_engine())


def test_create_devuelve_el_registro_con_id_y_sus_campos(repository):
    datos = nueva_ruta(numero_ruta=0)
    creada = repository.create(datos)
    assert isinstance(creada["id"], int)
    assert creada == {"id": creada["id"], **datos}


def test_create_queda_guardado_en_la_bd(repository):
    datos = nueva_ruta(numero_ruta=1000)
    creada = repository.create(datos)
    with en_otra_sesion() as otra:
        assert SqlRepository(otra).find_by_id(creada["id"]) == {"id": creada["id"], **datos}


def test_find_by_id_devuelve_el_registro_correcto(repository):
    primera = repository.create(nueva_ruta(numero_ruta=11))
    segunda = repository.create(nueva_ruta(numero_ruta=22))
    assert repository.find_by_id(primera["id"]) == primera
    assert repository.find_by_id(segunda["id"]) == segunda


def test_find_by_id_de_un_id_inexistente_devuelve_none(repository):
    repository.create(nueva_ruta())
    assert repository.find_by_id(ID_INEXISTENTE) is None


def test_find_all_incluye_mis_registros_en_orden_de_creacion(repository):
    mias = [repository.create(nueva_ruta(numero_ruta=n)) for n in (3, 1, 2)]
    todas = repository.find_all()
    ids = [r["id"] for r in todas]
    posiciones = [ids.index(r["id"]) for r in mias]
    assert posiciones == sorted(posiciones)
    for r in mias:
        assert todas[ids.index(r["id"])] == r


def test_find_all_viene_ordenado_por_id(repository):
    repository.create(nueva_ruta())
    repository.create(nueva_ruta())
    ids = [r["id"] for r in repository.find_all()]
    assert ids == sorted(ids)


def test_delete_borra_el_registro_y_devuelve_true(repository):
    creada = repository.create(nueva_ruta())
    otra_que_queda = repository.create(nueva_ruta())
    assert repository.delete(creada["id"]) is True
    with en_otra_sesion() as otra:
        repo_nuevo = SqlRepository(otra)
        assert repo_nuevo.find_by_id(creada["id"]) is None
        assert repo_nuevo.find_by_id(otra_que_queda["id"]) == otra_que_queda


def test_delete_de_un_id_inexistente_devuelve_false(repository):
    creada = repository.create(nueva_ruta())
    assert repository.delete(ID_INEXISTENTE) is False
    assert repository.find_by_id(creada["id"]) == creada
