"""Misión 2: reglas de negocio del servicio de rutas (patrón AAA, valores límite)."""

import pytest

from app.service import MAX_NUMERO_RUTA, NotFoundError, RutasService, ValidationError, validate_ruta
from tests.fakes import MemoryRepository


def datos(**cambios):
    base = {"nombre_ruta": "Ruta Norte", "vehiculo_ruta": "Bus 12", "numero_ruta": 10}
    return {**base, **cambios}


# ---------- numero_ruta: rango 0..1000 (se usan literales, no la constante) ----------

def test_el_maximo_de_numero_ruta_es_1000():
    assert MAX_NUMERO_RUTA == 1000


@pytest.mark.parametrize("numero", [0, 1, 999, 1000])
def test_acepta_numero_ruta_dentro_del_rango(numero):
    # Arrange
    entrada = datos(numero_ruta=numero)
    # Act
    resultado = validate_ruta(entrada)
    # Assert
    assert resultado["numero_ruta"] == numero


@pytest.mark.parametrize(
    "numero, mensaje",
    [
        (-1, "numero_ruta cannot be negative"),
        (-500, "numero_ruta cannot be negative"),
        (1001, "numero_ruta cannot be greater than 1000"),
        (5000, "numero_ruta cannot be greater than 1000"),
    ],
)
def test_rechaza_numero_ruta_fuera_del_rango(numero, mensaje):
    with pytest.raises(ValidationError) as error:
        validate_ruta(datos(numero_ruta=numero))
    assert str(error.value) == mensaje


# ---------- textos obligatorios ----------

@pytest.mark.parametrize("campo", ["nombre_ruta", "vehiculo_ruta"])
@pytest.mark.parametrize("valor", ["", "   ", "\t \n", None])
def test_rechaza_texto_vacio_o_en_blanco(campo, valor):
    with pytest.raises(ValidationError) as error:
        validate_ruta(datos(**{campo: valor}))
    assert str(error.value) == f"{campo} is required"


@pytest.mark.parametrize("campo", ["nombre_ruta", "vehiculo_ruta"])
def test_rechaza_texto_ausente(campo):
    entrada = datos()
    del entrada[campo]
    with pytest.raises(ValidationError) as error:
        validate_ruta(entrada)
    assert str(error.value) == f"{campo} is required"


def test_quita_espacios_alrededor_pero_no_los_internos():
    resultado = validate_ruta(datos(nombre_ruta="  Ruta del Norte  ", vehiculo_ruta="\tBus  12 \n"))
    assert resultado["nombre_ruta"] == "Ruta del Norte"
    assert resultado["vehiculo_ruta"] == "Bus  12"


def test_acepta_textos_de_un_caracter():
    resultado = validate_ruta(datos(nombre_ruta="A", vehiculo_ruta="B"))
    assert (resultado["nombre_ruta"], resultado["vehiculo_ruta"]) == ("A", "B")


def test_devuelve_solo_los_tres_campos_validados():
    resultado = validate_ruta(datos(nombre_ruta=" Ruta Norte ", id=99, extra="x"))
    assert resultado == {"nombre_ruta": "Ruta Norte", "vehiculo_ruta": "Bus 12", "numero_ruta": 10}


# ---------- servicio con repositorio en memoria ----------

@pytest.fixture
def servicio(mocker):
    repositorio = MemoryRepository([{"id": 1, **datos()}])
    return RutasService(repositorio, mocker.Mock()), repositorio


def test_list_devuelve_lo_del_repositorio(servicio):
    service, repositorio = servicio
    assert service.list() == repositorio.find_all()


def test_get_devuelve_la_ruta_existente(servicio):
    service, _ = servicio
    assert service.get(1) == {"id": 1, **datos()}


def test_get_de_id_inexistente_lanza_not_found(servicio):
    service, _ = servicio
    with pytest.raises(NotFoundError) as error:
        service.get(999)
    assert str(error.value) == "ruta not found"


def test_create_guarda_los_datos_validados(servicio):
    service, repositorio = servicio
    creada = service.create(datos(nombre_ruta="  Ruta Este  ", numero_ruta=0))
    assert repositorio.find_by_id(creada["id"]) == {
        "id": creada["id"], "nombre_ruta": "Ruta Este", "vehiculo_ruta": "Bus 12", "numero_ruta": 0,
    }


def test_create_invalido_no_guarda_nada(servicio):
    service, repositorio = servicio
    antes = repositorio.find_all()
    with pytest.raises(ValidationError):
        service.create(datos(numero_ruta=1001))
    assert repositorio.find_all() == antes


def test_remove_borra_la_ruta(servicio):
    service, repositorio = servicio
    service.remove(1)
    assert repositorio.find_by_id(1) is None


def test_remove_de_id_inexistente_lanza_not_found(servicio):
    service, _ = servicio
    with pytest.raises(NotFoundError) as error:
        service.remove(999)
    assert str(error.value) == "ruta not found"
