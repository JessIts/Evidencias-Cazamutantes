# Reto final "Cazamutantes": transporte-escolar · Rutas

Suite de pruebas completa para la app generada por el reto final del bootcamp **bc-testing-adso**.
Este es un ejercicio aparte: no forma parte de ningún otro proyecto.

| Dato | Valor |
|---|---|
| Dominio | transporte-escolar |
| Entidad | `Ruta` / `Rutas` |
| Campos | `nombre_ruta` (texto), `vehiculo_ruta` (texto), `numero_ruta` (entero 0–1000) |
| Backend | FastAPI + SQLAlchemy + PostgreSQL (uv) |
| Frontend | React + Vite (pnpm) |
| E2E | Playwright (chromium) |

## Resultado

| Indicador | Valor |
|---|---|
| XP | **1050 / 1050**, nivel **Leyenda QA** |
| Misiones | 9 de 9 (8 misiones + jefe final) |
| Mutantes eliminados | **14 de 14** |
| Pistas usadas | **0** |
| Jefe final | Derrotado en **2 min 21 s** |
| Insignias | 🎬 Primer contacto · 🔬 Microscopio · 🧩 Ensamblador · 📜 Notario del contrato · 🎭 Maestro de dobles · 🗄️ Guardián de datos · 🕹️ Titiritero · 🏭 Fábrica verde · 👻 Cazafantasmas · 🎯 Francotirador · ⚡ Relámpago |

El código de la app (`api/app`, `front/src`) **no se modificó**: solo se escribieron pruebas y configuración
(umbrales de cobertura y workflow de CI).

## Archivos de prueba

| Archivo | Capa | Misión |
|---|---|---|
| `api/tests/conftest.py` | Fixtures: repositorio en memoria, notificador mock y `TestClient` con `dependency_overrides` | 2, 4, 5 |
| `api/tests/test_service.py` | Unitarias del servicio (AAA, valores límite) | 2 |
| `api/tests/test_api.py` | Contrato del API con `TestClient` | 4 |
| `api/tests/test_notificador.py` | Dobles de prueba (mock y stub) | 5 |
| `api/tests/test_repository.py` | Integración con PostgreSQL real | 6 |
| `front/tests/validate-form.test.js` | Validación pura del formulario | 3 |
| `front/tests/RutaForm.test.jsx` | Componente formulario (React Testing Library) | 3 |
| `front/tests/App.test.jsx` | Componente `App` con `vi.mock` del cliente HTTP | 3 |
| `e2e/tests/registro-ruta.spec.js` | Flujo completo navegador → API → BD | 1 |
| `e2e/tests/red-ruta.spec.js` | Red lenta y errores con `page.route` | 7 |
| `.github/workflows/ci.yml` | CI completo | 8 |

## Mutantes por fase y cómo se eliminaron

Un mutante es un cambio pequeño en el código de la app. La suite lo **elimina** si al menos un test
falla con ese cambio.

### Misión 1: Primer E2E (Playwright)

| Mutante | Qué rompía | Cómo se eliminó |
|---|---|---|
| **1a** · `App.jsx` | Después de guardar, la ruta nueva no aparecía en la lista hasta recargar (`setItems` devolvía la lista sin cambios). | El E2E *registra una ruta y la muestra en la lista* espera, sin recargar, que la lista contenga exactamente un `<li>` con el texto `nombre — vehículo (número)`. |
| **1b** · `api.js` | El formulario enviaba el POST a `/api/ruta` (singular), así que guardar terminaba en error. | El E2E *la ruta registrada llega al API* espera la respuesta del POST a `/api/rutas`, exige un `201` y consulta `GET /api/rutas/{id}` directamente para confirmar que se guardó en el backend. |

**Técnica:** valores únicos con `Date.now()`, localizadores accesibles (`getByLabel`, `getByRole`) y la
comprobación del registro por fuera de la interfaz (API y recarga de la página).

### Misión 2: Unitarias y cobertura (pytest)

| Mutante | Qué rompía | Cómo se eliminó |
|---|---|---|
| **2b** · `service.py` | `numero_ruta < 0` pasó a `< -1`, así que se aceptaba `-1`. | Prueba de valor límite parametrizada con `-1` y `-500`, que exige `ValidationError` con el mensaje exacto `numero_ruta cannot be negative`. |
| **2c** · `service.py` | Se quitó el `.strip()` de `vehiculo_ruta`, así que un vehículo hecho solo de espacios se aceptaba. | Pruebas con `""`, `"   "`, `"\t \n"` y `None` para cada campo de texto, más una que verifica que se recortan los espacios de los extremos pero no los internos. |

**Técnica:** patrón AAA, valores límite (-1, 0, 1000, 1001) usando **literales** en lugar de la constante
`MAX_NUMERO_RUTA` (si la constante muta, el test no se mueve con ella), y umbral `fail_under = 80`
en `pyproject.toml`.

### Misión 3: Componentes (React Testing Library)

| Mutante | Qué rompía | Cómo se eliminó |
|---|---|---|
| **3a** · `RutaForm.jsx` | El formulario no mostraba el mensaje de validación cuando faltaba un dato (`setError('')`). | Test que deja el nombre vacío, pulsa *Guardar* y exige `role="alert"` con `Nombre ruta es obligatorio`, además de que `onSubmit` (un `vi.fn()`) no se llame. |
| **3d** · `App.jsx` | Con la lista vacía no aparecía el aviso *Aún no hay registros.* (`items.length < 0`). | Test de `App` con `fetchRutas` simulado para devolver `[]`, que exige primero *Cargando…* y después el texto del estado vacío. |

**Técnica:** `userEvent.setup()`, consultas por etiqueta y rol, y `vi.mock('../src/api.js')` para
aislar el componente del backend.

### Misión 4: Contrato del API (TestClient)

| Mutante | Qué rompía | Cómo se eliminó |
|---|---|---|
| **4b** · `main.py` | El 404 respondía `{"error": ...}` en lugar de `{"detail": ...}`. | Se compara el cuerpo **completo**: `res.json() == {"detail": "ruta not found"}`, tanto en `GET` como en `DELETE` de un id desconocido. |
| **4c** · `main.py` | Borrar respondía `200` en lugar de `204`. | Test que exige `status_code == 204` y un cuerpo vacío (`res.content == b""`), y luego comprueba que un `GET` del mismo id da 404. |

**Técnica:** `app.dependency_overrides` con el repositorio en memoria (sin BD), cubriendo cada fila del
contrato de la ficha: 200, 201, 204, 404 y 422 con su `detail` exacto, más el `Content-Type`.

### Misión 5: Dobles de prueba (pytest-mock)

| Mutante | Qué rompía | Cómo se eliminó |
|---|---|---|
| **5a** · `service.py` | Al crear una ruta no se notificaba (la llamada se cambió por `pass`). | **Mock:** `notificador.ruta_created.assert_called_once_with(creada)`, que verifica una sola llamada, con el registro guardado (con `id` y textos limpios). |
| **5c** · `service.py` | Si el notificador fallaba, el error se volvía a lanzar y crear también fallaba. | **Stub:** `side_effect = RuntimeError("caído")`. `create` debe terminar bien y el registro debe estar en el repositorio. Además, por el API se exige `201` aunque el notificador falle. |

### Misión 6: Integración con BD (PostgreSQL real)

| Mutante | Qué rompía | Cómo se eliminó |
|---|---|---|
| **6a** · `repository.py` | Borrar un id inexistente devolvía `True`. | `delete(2_000_000_000) is False`, y además se comprueba que los datos propios siguen intactos. |
| **6b** · `repository.py` | La lista salía en orden inverso (`order_by(id.desc())`). | Se crean tres rutas y se verifica que **sus posiciones** en `find_all()` estén en orden de creación, y que la lista completa venga ordenada por `id`. |

**Técnica:** cada test crea sus propios datos con valores únicos y lee con **una sesión nueva**, para
confirmar que el dato realmente quedó guardado (`commit`). Nunca se cuentan filas ni se asume que la
tabla empieza vacía.

### Misión 7: Playwright a fondo (`page.route`)

| Mutante | Qué rompía | Cómo se eliminó |
|---|---|---|
| **7b** · `App.jsx` | Lo que se guardaba mientras la lista todavía cargaba desaparecía de la pantalla (`setItems(loaded)` en lugar de combinar). | Se retrasa 3 s la respuesta real del `GET` (`route.fetch()` + espera + `route.fulfill({ response })`), se guarda mientras dice *Cargando…*, y cuando llega la lista se exige que la ruta creada siga ahí exactamente una vez. |
| **7c** · `App.jsx` | Si el API fallaba al cargar la lista, no se mostraba ningún aviso. | `route.fulfill({ status: 500, body: '{}' })` antes de `page.goto('/')`, y se exige `role="alert"` con `No se pudo cargar la lista`. |

**Otros escenarios cubiertos:** doble clic en *Guardar* con un POST lento (se envía un solo POST), lista
vacía simulada y un POST rechazado con un `detail` inventado.

### Misión 8: CI completo (sin mutantes)

`.github/workflows/ci.yml` tiene un único job con:
- Un servicio `postgres:18-alpine` con el mismo usuario, base y puerto que `compose.yaml` (`reto` / `rutas` / `5584`).
- Tests del backend (`uv run pytest`, cobertura ≥ 80) y del front (`pnpm test`, umbral de líneas ≥ 80 en `vite.config.js`).
- El backend en segundo plano, la instalación de chromium, una espera con `curl --retry` (sin sleeps fijos) y los E2E.
- La subida del reporte de Playwright y de `api.log` con `if: failure()`.
- Todas las acciones con versión fija y ningún `continue-on-error`.

### Jefe final: el mutante fantasma (5 rondas)

El fantasma agrega latencia aleatoria al API (0–1.2 s) e inserta filas en la tabla mientras corren los
tests. No es un defecto de la app: lo que pone a prueba es si los tests son frágiles. La suite lo superó
en **2 min 21 s**, sin cambios, porque se escribió resistente desde la primera misión:

- **Valores únicos** en cada test (`Date.now()`, `time.time_ns()`, `uuid`).
- **Aserciones sobre los registros propios**, nunca sobre el total: `filter({ hasText })`, posiciones de los ids propios.
- **Sin `waitForTimeout` ni sleeps:** solo aserciones web que esperan solas (`toBeVisible`, `toHaveCount`, `toHaveText`).
- **Estado vacío y errores con `page.route`**, no con la BD real.
- **Alertas acotadas al formulario** (`getByRole('form', { name: 'Nuevo registro' }).getByRole('alert')`), para que no choquen con otras alertas en pantalla.

## Cómo ejecutar

Desde `partida/`:

```bash
docker compose up -d --wait db                                  # BD (puerto 5584)
cd api && uv run pytest                                         # backend + cobertura
cd ../front && pnpm test                                        # componentes + cobertura
cd ../api && uv run uvicorn app.main:app --port 8184            # backend (déjalo corriendo)
cd ../e2e && pnpm test                                          # E2E (en otra terminal)
```

Desde `reto-final/`: `./reto verificar` para ver el marcador y `./reto informe` para generar la entrega.
