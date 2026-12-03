// Lógica pura del formulario: sin React, sin DOM.
// Devuelve el mensaje de error, o una cadena vacía si los datos son válidos.
export function validateRutaForm({ nombre_ruta, vehiculo_ruta }) {
  if (!nombre_ruta.trim()) return 'Nombre ruta es obligatorio';
  if (!vehiculo_ruta.trim()) return 'Vehiculo ruta es obligatorio';
  return '';
}
