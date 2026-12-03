import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import App from '../src/App';

type Resp = { status: number; body: unknown };
type Handler = (url: string, init?: RequestInit) => Resp | undefined;

const ESTACIONES = [
  { id: 'ST-01', nombre: 'Ágora', capacidad: 16, bicisDisponibles: 10, patinetesDisponibles: 4, docksLibres: 2, semaforo: 'NORMAL' },
  { id: 'ST-02', nombre: 'Biblioteca', capacidad: 16, bicisDisponibles: 8, patinetesDisponibles: 3, docksLibres: 5, semaforo: 'NORMAL' },
  { id: 'ST-03', nombre: 'Cafetería', capacidad: 12, bicisDisponibles: 0, patinetesDisponibles: 0, docksLibres: 12, semaforo: 'VACIA' },
  { id: 'ST-04', nombre: 'Deportes', capacidad: 12, bicisDisponibles: 6, patinetesDisponibles: 2, docksLibres: 0, semaforo: 'LLENA' },
  { id: 'ST-05', nombre: 'Edificio Rectorado', capacidad: 14, bicisDisponibles: 7, patinetesDisponibles: 3, docksLibres: 4, semaforo: 'NORMAL' },
  { id: 'ST-06', nombre: 'Facultad de Ciencias', capacidad: 14, bicisDisponibles: 5, patinetesDisponibles: 2, docksLibres: 7, semaforo: 'NORMAL' },
  { id: 'ST-07', nombre: 'CPI', capacidad: 10, bicisDisponibles: 3, patinetesDisponibles: 0, docksLibres: 6, semaforo: 'NORMAL' },
  { id: 'ST-08', nombre: 'Residencia', capacidad: 15, bicisDisponibles: 4, patinetesDisponibles: 2, docksLibres: 9, semaforo: 'NORMAL' },
];

const veh = (id: string, tipo: string, estacionId: string, estado: string, bateria: number | null) => ({
  id, tipo, estacionId, estado, bateria,
  reservable: estado === 'DISPONIBLE' && (bateria === null || bateria >= 20),
  bateriaBaja: bateria !== null && bateria < 20,
});

const PATINETES_20 = Array.from({ length: 17 }, (_, i) =>
  veh(`P-${String(i + 1).padStart(3, '0')}`, 'PATINETE', 'ST-01', 'DISPONIBLE', 80));
const P004 = veh('P-004', 'PATINETE', 'ST-01', 'DISPONIBLE', 88);
const P018 = veh('P-018', 'PATINETE', 'ST-07', 'DISPONIBLE', 19);
const B001 = veh('B-001', 'BICI', 'ST-01', 'DISPONIBLE', null);

function instalarFetch(handler: Handler) {
  const mock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const r =
      handler(url, init) ??
      (url.includes('/api/estaciones')
        ? { status: 200, body: ESTACIONES }
        : url.includes('/api/vehiculos')
          ? { status: 200, body: [P004, P018, B001] }
          : { status: 404, body: { code: 'NO_ENCONTRADO', message: 'x' } });
    return new Response(JSON.stringify(r.body), {
      status: r.status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}

function usuarioDe(init?: RequestInit): string | null {
  return new Headers(init?.headers).get('X-Usuario-Id');
}

async function abrirFicha(user: ReturnType<typeof userEvent.setup>, id: string) {
  const lista = await screen.findByRole('region', { name: /veh[ií]culos/i });
  await within(lista).findByText(new RegExp(id));
  await user.click(within(lista).getByRole('button', { name: new RegExp(id) }));
  return screen.findByRole('region', { name: /ficha/i });
}


function pct(el: HTMLElement): number {
  const now = Number(el.getAttribute('aria-valuenow'));
  const min = Number(el.getAttribute('aria-valuemin') ?? 0);
  const max = Number(el.getAttribute('aria-valuemax') ?? 100);
  return (now - min) / (max - min);
}

describe('Rediseño visual (US-8 y US-25)', () => {
  it('[US-8] Saludo de la sesión', async () => {
    instalarFetch(() => undefined);
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    const saludo = screen.getByText(/Hola,\s*Laia/);
    expect(saludo.closest('select')).toBeNull();
    const selector = screen.getByLabelText(/usuario/i);
    expect(selector.tagName).toBe('SELECT');
    const fuera = screen.queryAllByText(/Marc Soler/).filter((n) => !n.closest('select'));
    expect(fuera).toHaveLength(0);
    expect(within(selector).getByRole('option', { name: /Marc Soler/ })).toHaveValue('u2');
  });

  it('[US-8] Tarjeta de estación', async () => {
    instalarFetch(() => undefined);
    render(<App />);
    const seccion = await screen.findByRole('region', { name: /estaciones/i });
    const agora = (await within(seccion).findAllByRole('listitem'))[0];
    expect(within(agora).getByRole('heading', { name: 'Ágora' })).toBeInTheDocument();
    expect(agora).toHaveTextContent(/10\s*bicis/i);
    expect(agora).toHaveTextContent(/4\s*patinetes/i);
    expect(agora).toHaveTextContent('Docks libres 2');
    expect(agora).toHaveTextContent('NORMAL');
    const barra = within(agora).getByRole('progressbar');
    expect(barra).toHaveAttribute('aria-valuenow');
    expect(pct(barra)).toBeCloseTo(14 / 16, 2);
  });

  it('[US-8] Batería baja con barra', async () => {
    instalarFetch((url) =>
      url.includes('/api/vehiculos') && url.includes('estacionId=ST-07') && url.includes('tipo=PATINETE')
        ? { status: 200, body: [P018] }
        : undefined,
    );
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    await user.selectOptions(screen.getByLabelText('Estación'), 'ST-07');
    await user.selectOptions(screen.getByLabelText('Tipo'), 'PATINETE');
    const lista = await screen.findByRole('region', { name: /veh[ií]culos/i });
    await waitFor(() => expect(within(lista).getAllByRole('listitem')).toHaveLength(1));
    const fila = within(lista).getByRole('listitem');
    expect(fila).toHaveTextContent('P-018');
    expect(fila).toHaveTextContent('batería baja');
    const barra = within(fila).getByRole('progressbar');
    expect(barra).toHaveAttribute('aria-valuenow', '19');
  });

  it('[US-25] Abrir y cerrar la ficha', async () => {
    instalarFetch(() => undefined);
    const user = userEvent.setup();
    render(<App />);
    const ficha = await abrirFicha(user, 'P-004');
    expect(within(ficha).getByRole('button', { name: 'Reservar 10 min' })).toBeEnabled();
    expect(within(ficha).getByRole('button', { name: 'Desbloquear' })).toBeEnabled();
    await user.click(within(ficha).getByRole('button', { name: /cerrar/i }));
    await waitFor(() => expect(screen.queryByRole('region', { name: /ficha/i })).toBeNull());
    expect(screen.queryByRole('button', { name: 'Desbloquear' })).toBeNull();
  });

  it('[US-8] Lista vacía', async () => {
    instalarFetch((url) =>
      url.includes('/api/vehiculos') && url.includes('tipo=BICI') && url.includes('bateriaMin=50')
        ? { status: 200, body: [] }
        : undefined,
    );
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    await user.selectOptions(screen.getByLabelText('Tipo'), 'BICI');
    const bateria = screen.getByLabelText(/Batería/);
    await user.clear(bateria);
    await user.type(bateria, '50');
    const lista = await screen.findByRole('region', { name: /veh[ií]culos/i });
    await waitFor(() => expect(within(lista).queryAllByRole('listitem')).toHaveLength(0));
    expect(lista.textContent).toMatch(/no hay|ning[uú]n|sin veh/i);
  });
});
