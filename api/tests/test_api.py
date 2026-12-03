"""Misión 4: contrato del API (códigos, forma del JSON y Content-Type) con TestClient."""

NUEVA = {"nombre_ruta": "  Ruta Centro  ", "vehiculo_ruta": " Van 7 ", "numero_ruta": 42}


def es_json(res):
    return res.headers["content-type"].startswith("application/json")


# ---------- GET /api/rutas ----------

def test_listar_responde_200_con_la_lista_ordenada_por_id(client):
    res = client.get("/api/rutas")
    assert res.status_code == 200
    assert es_json(res)
    assert [r["id"] for r in res.json()] == [1, 2]
    assert res.json()[0] == {"id": 1, "nombre_ruta": "Ruta Norte", "vehiculo_ruta": "Bus 12", "numero_ruta": 5}


# ---------- GET /api/rutas/{id} ----------

def test_obtener_responde_200_con_el_registro(client):
    res = client.get("/api/rutas/2")
    assert res.status_code == 200
    assert es_json(res)
    assert res.json() == {"id": 2, "nombre_ruta": "Ruta Sur", "vehiculo_ruta": "Buseta 3", "numero_ruta": 1000}


def test_obtener_id_desconocido_responde_404_con_detail(client):
    res = client.get("/api/rutas/99")
    assert res.status_code == 404
    assert es_json(res)
    assert res.json() == {"detail": "ruta not found"}


# ---------- POST /api/rutas ----------

def test_crear_responde_201_con_el_registro_creado(client, repo):
    res = client.post("/api/rutas", json=NUEVA)
    assert res.status_code == 201
    assert es_json(res)
    cuerpo = res.json()
    assert cuerpo == {"id": cuerpo["id"], "nombre_ruta": "Ruta Centro", "vehiculo_ruta": "Van 7", "numero_ruta": 42}
    assert repo.find_by_id(cuerpo["id"]) == cuerpo


def test_crear_y_luego_obtener_devuelve_lo_mismo(client):
    creada = client.post("/api/rutas", json=NUEVA).json()
    res = client.get(f"/api/rutas/{creada['id']}")
    assert res.status_code == 200
    assert res.json() == creada


def test_crear_con_numero_mayor_al_maximo_responde_422_con_detail(client, repo):
    antes = repo.find_all()
    res = client.post("/api/rutas", json={**NUEVA, "numero_ruta": 1001})
    assert res.status_code == 422
    assert es_json(res)
    assert res.json() == {"detail": "numero_ruta cannot be greater than 1000"}
    assert repo.find_all() == antes


def test_crear_con_numero_negativo_responde_422_con_detail(client):
    res = client.post("/api/rutas", json={**NUEVA, "numero_ruta": -1})
    assert res.status_code == 422
    assert res.json() == {"detail": "numero_ruta cannot be negative"}


def test_crear_con_nombre_en_blanco_responde_422_con_detail(client):
    res = client.post("/api/rutas", json={**NUEVA, "nombre_ruta": "   "})
    assert res.status_code == 422
    assert res.json() == {"detail": "nombre_ruta is required"}


def test_crear_con_vehiculo_vacio_responde_422_con_detail(client):
    res = client.post("/api/rutas", json={**NUEVA, "vehiculo_ruta": ""})
    assert res.status_code == 422
    assert res.json() == {"detail": "vehiculo_ruta is required"}


def test_crear_en_los_limites_responde_201(client):
    for numero in (0, 1000):
        res = client.post("/api/rutas", json={**NUEVA, "numero_ruta": numero})
        assert res.status_code == 201
        assert res.json()["numero_ruta"] == numero


# ---------- DELETE /api/rutas/{id} ----------

def test_borrar_responde_204_sin_cuerpo(client, repo):
    res = client.delete("/api/rutas/1")
    assert res.status_code == 204
    assert res.content == b""
    assert repo.find_by_id(1) is None
    assert client.get("/api/rutas/1").status_code == 404


def test_borrar_id_desconocido_responde_404_con_detail(client):
    res = client.delete("/api/rutas/99")
    assert res.status_code == 404
    assert es_json(res)
    assert res.json() == {"detail": "ruta not found"}
