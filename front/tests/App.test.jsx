import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';
import { createRuta, fetchRutas } from '../src/api.js';

vi.mock('../src/api.js', () => ({ fetchRutas: vi.fn(), createRuta: vi.fn() }));

const NORTE = { id: 1, nombre_ruta: 'Ruta Norte', vehiculo_ruta: 'Bus 12', numero_ruta: 517 };
const SUR = { id: 2, nombre_ruta: 'Ruta Sur', vehiculo_ruta: 'Buseta 3', numero_ruta: 1000 };

function diferido() {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  return { promise, resolve };
}

async function registrar(user, { nombre, vehiculo, numero }) {
  await user.type(screen.getByLabelText('Nombre ruta'), nombre);
  await user.type(screen.getByLabelText('Vehiculo ruta'), vehiculo);
  await user.type(screen.getByLabelText('Numero ruta'), numero);
  await user.click(screen.getByRole('button', { name: 'Guardar' }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe('App', () => {
  it('muestra "Cargando…" y luego el estado vacío', async () => {
    fetchRutas.mockResolvedValue([]);
    render(<App />);

    expect(screen.getByText('Cargando…')).toBeInTheDocument();
    expect(await screen.findByText('Aún no hay registros.')).toBeInTheDocument();
    expect(screen.queryByText('Cargando…')).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Rutas' })).not.toBeInTheDocument();
  });

  it('muestra la lista con los tres campos de cada ruta', async () => {
    fetchRutas.mockResolvedValue([NORTE, SUR]);
    render(<App />);

    const lista = await screen.findByRole('list', { name: 'Rutas' });
    const items = within(lista).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Ruta Norte — Bus 12 (517)');
    expect(items[1]).toHaveTextContent('Ruta Sur — Buseta 3 (1000)');
    expect(screen.queryByText('Aún no hay registros.')).not.toBeInTheDocument();
  });

  it('muestra una alerta si falla la carga', async () => {
    fetchRutas.mockRejectedValue(new Error('No se pudo cargar la lista'));
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la lista');
    expect(screen.queryByText('Aún no hay registros.')).not.toBeInTheDocument();
    expect(screen.queryByText('Cargando…')).not.toBeInTheDocument();
  });

  it('registra una ruta y la agrega a la lista', async () => {
    const user = userEvent.setup();
    fetchRutas.mockResolvedValue([NORTE]);
    createRuta.mockResolvedValue({ id: 3, nombre_ruta: 'Ruta Este', vehiculo_ruta: 'Van 7', numero_ruta: 42 });
    render(<App />);
    await screen.findByRole('list', { name: 'Rutas' });

    await registrar(user, { nombre: 'Ruta Este', vehiculo: 'Van 7', numero: '42' });

    expect(createRuta).toHaveBeenCalledTimes(1);
    expect(createRuta).toHaveBeenCalledWith({ nombre_ruta: 'Ruta Este', vehiculo_ruta: 'Van 7', numero_ruta: 42 });
    const items = within(screen.getByRole('list', { name: 'Rutas' })).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent('Ruta Este — Van 7 (42)');
  });

  it('pasa de estado vacío a lista al registrar la primera ruta', async () => {
    const user = userEvent.setup();
    fetchRutas.mockResolvedValue([]);
    createRuta.mockResolvedValue(NORTE);
    render(<App />);
    await screen.findByText('Aún no hay registros.');

    await registrar(user, { nombre: 'Ruta Norte', vehiculo: 'Bus 12', numero: '517' });

    expect(await screen.findByRole('list', { name: 'Rutas' })).toHaveTextContent('Ruta Norte — Bus 12 (517)');
    expect(screen.queryByText('Aún no hay registros.')).not.toBeInTheDocument();
  });

  it('muestra el error del API si falla al guardar', async () => {
    const user = userEvent.setup();
    fetchRutas.mockResolvedValue([]);
    createRuta.mockRejectedValue(new Error('numero_ruta cannot be greater than 1000'));
    render(<App />);
    await screen.findByText('Aún no hay registros.');

    await registrar(user, { nombre: 'Ruta X', vehiculo: 'Bus X', numero: '1001' });

    expect(await screen.findByRole('alert')).toHaveTextContent('numero_ruta cannot be greater than 1000');
  });

  it('conserva lo creado mientras la lista cargaba, sin duplicar', async () => {
    const user = userEvent.setup();
    const carga = diferido();
    fetchRutas.mockReturnValue(carga.promise);
    const creada = { id: 3, nombre_ruta: 'Ruta Este', vehiculo_ruta: 'Van 7', numero_ruta: 42 };
    createRuta.mockResolvedValue(creada);
    render(<App />);

    await registrar(user, { nombre: 'Ruta Este', vehiculo: 'Van 7', numero: '42' });
    await act(async () => carga.resolve([NORTE, creada]));

    const items = within(screen.getByRole('list', { name: 'Rutas' })).getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual(['Ruta Norte — Bus 12 (517)', 'Ruta Este — Van 7 (42)']);
  });

  it('conserva lo creado si la lista que llega no lo incluye', async () => {
    const user = userEvent.setup();
    const carga = diferido();
    fetchRutas.mockReturnValue(carga.promise);
    createRuta.mockResolvedValue({ id: 3, nombre_ruta: 'Ruta Este', vehiculo_ruta: 'Van 7', numero_ruta: 42 });
    render(<App />);

    await registrar(user, { nombre: 'Ruta Este', vehiculo: 'Van 7', numero: '42' });
    await act(async () => carga.resolve([NORTE]));

    const lista = screen.getByRole('list', { name: 'Rutas' });
    expect(lista).toHaveTextContent('Ruta Norte — Bus 12 (517)');
    expect(lista).toHaveTextContent('Ruta Este — Van 7 (42)');
  });
});
