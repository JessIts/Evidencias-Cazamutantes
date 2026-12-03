// Misión 1: primer E2E. Del formulario a la BD y de vuelta a la lista.
import { expect, test } from '@playwright/test';

const alertaDelFormulario = (page) => page.getByRole('form', { name: 'Nuevo registro' }).getByRole('alert');

const API = `http://localhost:${process.env.API_PORT ?? 8184}`;

function rutaUnica() {
  const sello = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  return { nombre: `E2E Ruta ${sello}`, vehiculo: `Bus ${sello}`, numero: String(Date.now() % 1000) };
}

async function registrar(page, { nombre, vehiculo, numero }) {
  await page.getByLabel('Nombre ruta').fill(nombre);
  await page.getByLabel('Vehiculo ruta').fill(vehiculo);
  await page.getByLabel('Numero ruta').fill(numero);
  await page.getByRole('button', { name: 'Guardar' }).click();
}

test('registra una ruta y la muestra en la lista con sus tres campos', async ({ page }) => {
  const ruta = rutaUnica();
  await page.goto('/');

  await registrar(page, ruta);

  const lista = page.getByRole('list', { name: 'Rutas' });
  const mia = lista.getByRole('listitem').filter({ hasText: ruta.nombre });
  await expect(mia).toHaveCount(1);
  await expect(mia).toHaveText(`${ruta.nombre} — ${ruta.vehiculo} (${ruta.numero})`);
  await expect(page.getByLabel('Nombre ruta')).toHaveValue('');
});

test('la ruta registrada llega al API y sigue ahí al recargar', async ({ page, request }) => {
  const ruta = rutaUnica();
  await page.goto('/');

  const post = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/rutas'));
  await registrar(page, ruta);
  const respuesta = await post;
  expect(respuesta.status()).toBe(201);
  const creada = await respuesta.json();

  // Está guardada en el backend
  const res = await request.get(`${API}/api/rutas/${creada.id}`);
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({
    id: creada.id,
    nombre_ruta: ruta.nombre,
    vehiculo_ruta: ruta.vehiculo,
    numero_ruta: Number(ruta.numero),
  });

  // Y la lista la vuelve a mostrar después de recargar (viene de la BD, no del estado local)
  await page.reload();
  await expect(
    page.getByRole('list', { name: 'Rutas' }).getByRole('listitem').filter({ hasText: ruta.nombre }),
  ).toHaveText(`${ruta.nombre} — ${ruta.vehiculo} (${ruta.numero})`);
});

test('quita los espacios alrededor de los textos al registrar', async ({ page }) => {
  const ruta = rutaUnica();
  await page.goto('/');

  await registrar(page, { ...ruta, nombre: `   ${ruta.nombre}   `, vehiculo: `  ${ruta.vehiculo} ` });

  await expect(
    page.getByRole('list', { name: 'Rutas' }).getByRole('listitem').filter({ hasText: ruta.nombre }),
  ).toHaveText(`${ruta.nombre} — ${ruta.vehiculo} (${ruta.numero})`);
});

test('no registra si falta el nombre y muestra la alerta', async ({ page }) => {
  const ruta = rutaUnica();
  const posts = [];
  page.on('request', (r) => r.method() === 'POST' && posts.push(r));
  await page.goto('/');

  await registrar(page, { ...ruta, nombre: '   ' });

  await expect(alertaDelFormulario(page)).toHaveText('Nombre ruta es obligatorio');
  expect(posts).toHaveLength(0);
  await expect(page.getByText(ruta.vehiculo)).toHaveCount(0);
});

test('muestra el error del API si el número supera 1000', async ({ page }) => {
  const ruta = { ...rutaUnica(), numero: '1001' };
  await page.goto('/');

  await registrar(page, ruta);

  await expect(alertaDelFormulario(page)).toHaveText('numero_ruta cannot be greater than 1000');
  await expect(page.getByText(ruta.nombre)).toHaveCount(0);
});
