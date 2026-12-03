// Misión 7: Playwright a fondo. Red lenta y errores simulados con page.route.
import { expect, test } from '@playwright/test';

const alertaDelFormulario = (page) => page.getByRole('form', { name: 'Nuevo registro' }).getByRole('alert');

function rutaUnica() {
  const sello = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  return { nombre: `Red Ruta ${sello}`, vehiculo: `Van ${sello}`, numero: String(Date.now() % 1000) };
}

const esColeccion = (url) => new URL(url).pathname === '/api/rutas';

// Retrasa la respuesta REAL del API para un método (datos reales, solo más lentos)
async function retrasar(page, metodo, ms) {
  await page.route('**/api/rutas', async (route) => {
    if (route.request().method() !== metodo) return route.fallback();
    const response = await route.fetch();
    await new Promise((r) => setTimeout(r, ms));
    await route.fulfill({ response });
  });
}

async function llenar(page, { nombre, vehiculo, numero }) {
  await page.getByLabel('Nombre ruta').fill(nombre);
  await page.getByLabel('Vehiculo ruta').fill(vehiculo);
  await page.getByLabel('Numero ruta').fill(numero);
}

function miItem(page, nombre) {
  return page.getByRole('list', { name: 'Rutas' }).getByRole('listitem').filter({ hasText: nombre });
}

test('doble clic en Guardar con POST lento envía un solo POST', async ({ page }) => {
  const ruta = rutaUnica();
  await retrasar(page, 'POST', 800);
  const posts = [];
  page.on('request', (r) => r.method() === 'POST' && esColeccion(r.url()) && posts.push(r));
  await page.goto('/');
  await llenar(page, ruta);

  const guardar = page.getByRole('button', { name: 'Guardar' });
  await guardar.dblclick();
  await expect(guardar).toBeDisabled();

  await expect(miItem(page, ruta.nombre)).toHaveCount(1);
  await expect(guardar).toBeEnabled();
  expect(posts).toHaveLength(1);
});

test('guardar mientras la lista carga conserva la ruta creada', async ({ page }) => {
  const ruta = rutaUnica();
  await retrasar(page, 'GET', 3000);
  await page.goto('/');
  await expect(page.getByText('Cargando…')).toBeVisible();

  await llenar(page, ruta);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(miItem(page, ruta.nombre)).toHaveCount(1);

  // Cuando por fin llega la lista (pedida antes de crear), la ruta no debe desaparecer ni duplicarse
  await expect(page.getByText('Cargando…')).toBeHidden({ timeout: 15_000 });
  await expect(miItem(page, ruta.nombre)).toHaveCount(1);
  await expect(miItem(page, ruta.nombre)).toHaveText(`${ruta.nombre} — ${ruta.vehiculo} (${ruta.numero})`);
});

test('si el API falla al listar, muestra una alerta', async ({ page }) => {
  await page.route('**/api/rutas', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ status: 500, body: '{}' }) : route.fallback(),
  );
  await page.goto('/');

  await expect(page.getByRole('alert')).toHaveText('No se pudo cargar la lista');
  await expect(page.getByText('Aún no hay registros.')).toHaveCount(0);
  await expect(page.getByText('Cargando…')).toBeHidden();
});

test('con la lista vacía muestra el estado vacío', async ({ page }) => {
  await page.route('**/api/rutas', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
      : route.fallback(),
  );
  await page.goto('/');

  await expect(page.getByText('Aún no hay registros.')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Rutas' })).toHaveCount(0);
});

test('si el API rechaza el POST, muestra su detail y no agrega la ruta', async ({ page }) => {
  const ruta = rutaUnica();
  await page.route('**/api/rutas', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 422,
          contentType: 'application/json',
          body: JSON.stringify({ detail: 'Error inventado por la prueba' }),
        })
      : route.fallback(),
  );
  await page.goto('/');
  await llenar(page, ruta);
  await page.getByRole('button', { name: 'Guardar' }).click();

  await expect(alertaDelFormulario(page)).toHaveText('Error inventado por la prueba');
  await expect(page.getByText(ruta.nombre)).toHaveCount(0);
  await expect(page.getByLabel('Nombre ruta')).toHaveValue(ruta.nombre);
});
