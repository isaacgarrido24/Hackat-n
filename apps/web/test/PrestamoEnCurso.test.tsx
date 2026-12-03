import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import App from '../src/App';

const ESTACIONES = [
  { id: 'ST-01', nombre: 'Ágora', capacidad: 16, bicisDisponibles: 10, patinetesDisponibles: 4, docksLibres: 2, semaforo: 'NORMAL' },
  { id: 'ST-05', nombre: 'Edificio Rectorado', capacidad: 14, bicisDisponibles: 7, patinetesDisponibles: 3, docksLibres: 4, semaforo: 'NORMAL' },
  { id: 'ST-07', nombre: 'CPI', capacidad: 10, bicisDisponibles: 10, patinetesDisponibles: 0, docksLibres: 0, semaforo: 'LLENA' },
];
const B001 = { id: 'B-001', tipo: 'BICI', estacionId: 'ST-01', estado: 'DISPONIBLE', bateria: null, reservable: true, bateriaBaja: false };
const PRESTAMO = {
  codigo: 'BC-7K3Q', vehiculoId: 'B-001', usuarioId: 'u1', estacionOrigenId: 'ST-01', estacionDestinoId: null,
  inicio: new Date().toISOString(), fin: null, minutos: null, estado: 'EN_CURSO', excedido: false,
};

function instalarFetch(devolver: (estacionId: string) => { status: number; body: unknown }) {
  const mock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    let r: { status: number; body: unknown };
    if (url.includes('/api/estaciones')) r = { status: 200, body: ESTACIONES };
    else if (url.includes('/api/vehiculos?') || url.endsWith('/api/vehiculos')) r = { status: 200, body: [B001] };
    else if (url.endsWith('/api/vehiculos/B-001/desbloquear')) r = { status: 201, body: { vehiculo: { ...B001, estado: 'EN_USO' }, prestamo: PRESTAMO } };
    else if (url.endsWith('/api/prestamos/BC-7K3Q/devolver')) r = devolver(JSON.parse(String(init?.body)).estacionId);
    else r = { status: 404, body: { code: 'NO_ENCONTRADO', message: 'x' } };
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { 'Content-Type': 'application/json' } });
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}

async function desbloquearB001(user: ReturnType<typeof userEvent.setup>) {
  const lista = await screen.findByRole('region', { name: /veh[ií]culos/i });
  await within(lista).findByText(/B-001/);
  await user.click(within(lista).getByRole('button', { name: /B-001/ }));
  const ficha = await screen.findByRole('region', { name: /ficha/i });
  await user.click(within(ficha).getByRole('button', { name: 'Desbloquear' }));
  return screen.findByRole('region', { name: /préstamo en curso/i });
}

describe('Préstamo en curso: devolver (US-26)', () => {
  it('[US-26] CA1 Préstamo en curso visible con código, vehículo, origen, tiempo y selector', async () => {
    instalarFetch(() => ({ status: 500, body: {} }));
    const user = userEvent.setup();
    render(<App />);
    const panel = await desbloquearB001(user);
    expect(panel).toHaveTextContent('BC-7K3Q');
    expect(panel).toHaveTextContent('B-001');
    expect(panel).toHaveTextContent('Ágora');
    expect(panel).toHaveTextContent(/Tiempo transcurrido: \d+ min/);
    expect(within(panel).getByLabelText(/devolver en/i)).toBeInTheDocument();
  });

  it('[US-26] CA2 Devolución desde la pantalla: finalizado con sus minutos', async () => {
    const f = instalarFetch((estacionId) => ({
      status: 200,
      body: { vehiculo: { ...B001, estacionId }, prestamo: { ...PRESTAMO, estado: 'FINALIZADO', estacionDestinoId: estacionId, minutos: 40 } },
    }));
    const user = userEvent.setup();
    render(<App />);
    const panel = await desbloquearB001(user);
    await user.selectOptions(within(panel).getByLabelText(/devolver en/i), 'ST-05');
    await user.click(within(panel).getByRole('button', { name: 'Devolver' }));
    expect(await within(panel).findByRole('status')).toHaveTextContent(/Edificio Rectorado.*40 min/);
    const llamada = f.mock.calls.find((c) => String(c[0]).endsWith('/api/prestamos/BC-7K3Q/devolver'));
    expect(new Headers(llamada?.[1]?.headers).get('X-Usuario-Id')).toBe('u1');
  });

  it('[US-26] CA3 Mensaje de estación llena en castellano', async () => {
    instalarFetch(() => ({ status: 409, body: { code: 'ESTACION_LLENA', message: 'Estación llena' } }));
    const user = userEvent.setup();
    render(<App />);
    const panel = await desbloquearB001(user);
    await user.selectOptions(within(panel).getByLabelText(/devolver en/i), 'ST-07');
    await user.click(within(panel).getByRole('button', { name: 'Devolver' }));
    const aviso = await within(panel).findByRole('alert');
    expect(aviso.textContent).toMatch(/llena/i);
    expect(aviso.textContent).not.toContain('ESTACION_LLENA');
  });
});
