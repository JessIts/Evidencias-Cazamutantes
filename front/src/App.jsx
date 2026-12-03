import { useEffect, useState } from 'react';
import { createRuta, fetchRutas } from './api.js';
import RutaForm from './RutaForm.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRutas()
      // Combina en lugar de reemplazar: conserva lo creado mientras la lista cargaba
      .then(
        (loaded) =>
          setItems((current) => [
            ...loaded,
            ...current.filter((item) => !loaded.some((x) => x.id === item.id)),
          ]),
        (err) => setError(err.message),
      )
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(ruta) {
    const created = await createRuta(ruta);
    setItems((current) => [...current, created]);
  }

  return (
    <main>
      <h1>transporte-escolar — Rutas</h1>
      {error && <p role="alert">{error}</p>}
      {loading && <p>Cargando…</p>}
      {!loading && !error && items.length === 0 && <p>Aún no hay registros.</p>}
      {items.length > 0 && (
        <ul aria-label="Rutas">
          {items.map((item) => (
            <li key={item.id}>
              {item.nombre_ruta} — {item.vehiculo_ruta} ({item.numero_ruta})
            </li>
          ))}
        </ul>
      )}
      <RutaForm onSubmit={handleCreate} />
    </main>
  );
}
