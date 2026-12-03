# Ficha — transporte-escolar

| Dato | Valor |
|---|---|
| Dominio | transporte-escolar |
| Entidad | Ruta (`ruta`), plural Rutas (`rutas`) |
| Campos | `nombre_ruta` (texto, obligatorio), `vehiculo_ruta` (texto, obligatorio), `numero_ruta` (entero de 0 a 1000) |
| Backend | fastapi |
| API | http://localhost:8184 |
| Frontend | http://localhost:4284 |
| BD PostgreSQL | `localhost:5584`, base `rutas`, usuario y contraseña `reto` |

## Contrato del API

| Método | Ruta | Respuestas |
|---|---|---|
| `GET` | `/api/rutas` | 200 con la lista, ordenada por `id` |
| `GET` | `/api/rutas/{id}` | 200 con el registro · 404 `{"detail": "ruta not found"}` |
| `POST` | `/api/rutas` | 201 con el registro creado · 422 `{"detail": "..."}` |
| `DELETE` | `/api/rutas/{id}` | 204 · 404 |

Reglas: `nombre_ruta` y `vehiculo_ruta` son obligatorios y se guardan sin espacios al inicio ni al final;
`numero_ruta` es un entero entre 0 y 1000, ambos incluidos. Al crear, el servicio avisa al notificador
con el registro guardado; si el notificador falla, el registro se guarda igual.

## Comandos (desde partida/)

| Para | Comando |
|---|---|
| Levantar la BD | `docker compose up -d --wait db` |
| Arrancar el backend | `cd api && uv run uvicorn app.main:app --port 8184` |
| Tests del backend | `cd api && uv run pytest` |
| Tests del front | `cd front && pnpm test` |
| Abrir el front | `cd front && pnpm dev --port 4284` |
| E2E (con el backend arriba) | `cd e2e && pnpm test` |
