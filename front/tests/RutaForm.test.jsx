import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RutaForm from '../src/RutaForm.jsx';

function montar(onSubmit = vi.fn()) {
  const user = userEvent.setup();
  render(<RutaForm onSubmit={onSubmit} />);
  const campos = {
    nombre: screen.getByLabelText('Nombre ruta'),
    vehiculo: screen.getByLabelText('Vehiculo ruta'),
    numero: screen.getByLabelText('Numero ruta'),
    guardar: screen.getByRole('button', { name: 'Guardar' }),
  };
  async function llenar({ nombre = 'Ruta Norte', vehiculo = 'Bus 12', numero = '7' } = {}) {
    if (nombre) await user.type(campos.nombre, nombre);
    if (vehiculo) await user.type(campos.vehiculo, vehiculo);
    if (numero) await user.type(campos.numero, numero);
  }
  return { user, onSubmit, campos, llenar };
}

describe('RutaForm', () => {
  it('envía una sola vez los datos limpios y el número como número', async () => {
    const { user, onSubmit, campos, llenar } = montar();
    await llenar({ nombre: '  Ruta Norte  ', vehiculo: ' Bus 12 ', numero: '7' });
    await user.click(campos.guardar);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ nombre_ruta: 'Ruta Norte', vehiculo_ruta: 'Bus 12', numero_ruta: 7 });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('acepta el número 0', async () => {
    const { user, onSubmit, campos, llenar } = montar();
    await llenar({ numero: '0' });
    await user.click(campos.guardar);
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ numero_ruta: 0 }));
  });

  it('no envía y muestra alerta si falta el nombre', async () => {
    const { user, onSubmit, campos, llenar } = montar();
    await llenar({ nombre: '' });
    await user.click(campos.guardar);

    expect(screen.getByRole('alert')).toHaveTextContent('Nombre ruta es obligatorio');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('no envía y muestra alerta si el vehículo está en blanco', async () => {
    const { user, onSubmit, campos, llenar } = montar();
    await llenar({ vehiculo: '   ' });
    await user.click(campos.guardar);

    expect(screen.getByRole('alert')).toHaveTextContent('Vehiculo ruta es obligatorio');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('quita la alerta al corregir y enviar', async () => {
    const { user, onSubmit, campos, llenar } = montar();
    await llenar({ nombre: '' });
    await user.click(campos.guardar);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(campos.nombre, 'Ruta Sur');
    await user.click(campos.guardar);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('limpia el formulario después de guardar', async () => {
    const { user, campos, llenar } = montar();
    await llenar();
    await user.click(campos.guardar);

    expect(campos.nombre).toHaveValue('');
    expect(campos.vehiculo).toHaveValue('');
    expect(campos.numero).toHaveValue(null);
  });

  it('deshabilita Guardar mientras guarda: un doble clic envía una sola vez', async () => {
    let terminar;
    const onSubmit = vi.fn(() => new Promise((resolve) => { terminar = resolve; }));
    const { user, campos, llenar } = montar(onSubmit);
    await llenar();

    await user.dblClick(campos.guardar);
    expect(campos.guardar).toBeDisabled();
    expect(onSubmit).toHaveBeenCalledTimes(1);

    await act(async () => terminar());
    expect(campos.guardar).toBeEnabled();
  });

  it('muestra el error si onSubmit falla y conserva lo escrito', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('numero_ruta cannot be greater than 1000'));
    const { user, campos, llenar } = montar(onSubmit);
    await llenar({ numero: '1001' });
    await user.click(campos.guardar);

    expect(await screen.findByRole('alert')).toHaveTextContent('numero_ruta cannot be greater than 1000');
    expect(campos.nombre).toHaveValue('Ruta Norte');
    expect(campos.guardar).toBeEnabled();
  });
});
