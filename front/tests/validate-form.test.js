import { describe, expect, it } from 'vitest';
import { validateRutaForm } from '../src/validate-form.js';

const valido = { nombre_ruta: 'Ruta Norte', vehiculo_ruta: 'Bus 12' };

describe('validateRutaForm', () => {
  it('devuelve cadena vacía con datos válidos', () => {
    expect(validateRutaForm(valido)).toBe('');
  });

  it.each(['', '   ', '\t'])('exige nombre_ruta (%j)', (nombre) => {
    expect(validateRutaForm({ ...valido, nombre_ruta: nombre })).toBe('Nombre ruta es obligatorio');
  });

  it.each(['', '   ', '\t'])('exige vehiculo_ruta (%j)', (vehiculo) => {
    expect(validateRutaForm({ ...valido, vehiculo_ruta: vehiculo })).toBe('Vehiculo ruta es obligatorio');
  });

  it('con ambos vacíos informa primero el nombre', () => {
    expect(validateRutaForm({ nombre_ruta: '', vehiculo_ruta: '' })).toBe('Nombre ruta es obligatorio');
  });

  it('acepta textos de un carácter', () => {
    expect(validateRutaForm({ nombre_ruta: 'A', vehiculo_ruta: 'B' })).toBe('');
  });
});
