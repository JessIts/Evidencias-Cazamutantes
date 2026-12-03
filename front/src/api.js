// Cliente HTTP del API. En los tests de componentes se reemplaza con vi.mock.
export async function fetchRutas() {
  const res = await fetch('/api/rutas');
  if (!res.ok) throw new Error('No se pudo cargar la lista');
  return res.json();
}

export async function createRuta(ruta) {
  const res = await fetch('/api/rutas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ruta),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.detail ?? 'No se pudo guardar');
  return body;
}
