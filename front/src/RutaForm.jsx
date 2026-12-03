import { useState } from 'react';
import { validateRutaForm } from './validate-form.js';

// Formulario de registro. Valida con validateRutaForm y delega el envío en onSubmit.
export default function RutaForm({ onSubmit }) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const ruta = {
      nombre_ruta: form.get('nombre_ruta').trim(),
      vehiculo_ruta: form.get('vehiculo_ruta').trim(),
      numero_ruta: Number(form.get('numero_ruta')),
    };

    const validationError = validateRutaForm(ruta);
    setError(validationError);
    if (validationError) return;

    // Deshabilita el botón mientras guarda: un doble clic no envía dos veces
    setSaving(true);
    try {
      await onSubmit(ruta);
      event.target.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Nuevo registro">
      <label>
        Nombre ruta
        <input name="nombre_ruta" />
      </label>
      <label>
        Vehiculo ruta
        <input name="vehiculo_ruta" />
      </label>
      <label>
        Numero ruta
        <input name="numero_ruta" type="number" required />
      </label>
      <button type="submit" disabled={saving}>
        Guardar
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
