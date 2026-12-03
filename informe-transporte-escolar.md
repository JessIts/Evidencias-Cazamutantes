# Informe Cazamutantes — transporte-escolar

- Slug: `transporte-escolar` · Entidad: `ruta` (`nombre_ruta`, `vehiculo_ruta`, `numero_ruta` ≤ 1000) · Backend: fastapi
- Inicio: 2026-12-02 19:05 · Informe: 2026-12-02 20:28
- XP: 1050 · Nivel: Leyenda QA
- Jefe final: 2 min 21 s

| # | Misión | Semana | Mutantes eliminados | Superada | Pistas |
|---|---|---|---|---|---|
| 1 | Primer E2E | S1 | 2/2 | 2026-12-02 19:42 | 0 |
| 2 | Unitarias y cobertura | S2 | 2/2 | 2026-12-02 19:22 | 0 |
| 3 | Componentes | S3 | 2/2 | 2026-12-02 19:32 | 0 |
| 4 | Contrato del API | S4 | 2/2 | 2026-12-02 19:22 | 0 |
| 5 | Dobles de prueba | S5 | 2/2 | 2026-12-02 19:22 | 0 |
| 6 | Integración con BD | S6 | 2/2 | 2026-12-02 19:28 | 0 |
| 7 | Playwright a fondo | S7 | 2/2 | 2026-12-02 19:43 | 0 |
| 8 | CI completo | S8 | — | 2026-12-02 19:50 | 0 |
| 9 | Mutante fantasma | S1-S8 | — | 2026-12-02 19:54 | 0 |

## Insignias

- 🎬 Primer contacto
- 🔬 Microscopio
- 🧩 Ensamblador
- 📜 Notario del contrato
- 🎭 Maestro de dobles
- 🗄️ Guardián de datos
- 🕹️ Titiritero
- 🏭 Fábrica verde
- 👻 Cazafantasmas
- 🎯 Francotirador (3 misiones sin pistas)
- ⚡ Relámpago (jefe en menos de 20 min)

## Huellas de la suite

Huella de cada archivo de test y del workflow, sin espacios ni saltos de línea.

- huella `e1d67ee7ecedca14` .github/workflows/ci.yml (96 líneas)
- huella `c3e34a4f46015bb2` api/tests/conftest.py (31 líneas)
- huella `bdedf98b84287cf9` api/tests/test_api.py (102 líneas)
- huella `4a0e2363b2e8bd7f` api/tests/test_notificador.py (63 líneas)
- huella `9a5f61f7c4db7281` api/tests/test_repository.py (93 líneas)
- huella `dbd19fd1f67dc89a` api/tests/test_service.py (131 líneas)
- huella `e0ca01f401e001a7` e2e/tests/red-ruta.spec.js (107 líneas)
- huella `d3646b0d75501172` e2e/tests/registro-ruta.spec.js (92 líneas)
- huella `3c86c904257ac65b` front/tests/App.test.jsx (131 líneas)
- huella `52c34487abd44841` front/tests/RutaForm.test.jsx (105 líneas)
- huella `986cc04b7706d89d` front/tests/validate-form.test.js (26 líneas)

Sello: 921e035534aab281d0fb34617fc47838
