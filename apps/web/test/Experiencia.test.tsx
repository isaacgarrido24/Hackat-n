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


const CPI = [
  ...[51, 52, 53, 54, 55].map((n) => veh(`B-0${n}`, 'BICI', 'ST-07', 'DISPONIBLE', null)),
  P018,
];

const paso = (nombre: RegExp) => screen.getByRole('button', { name: nombre });

describe('Experiencia por pasos (US-8 y US-25)', () => {
  it('[US-8] Resumen de la flota', async () => {
    instalarFetch(() => undefined);
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    expect(screen.getByRole('heading', { level: 2, name: /tres pasos/i })).toBeInTheDocument();
    const resumen = screen.getByRole('region', { name: /resumen de la flota/i });
    expect(resumen).toHaveTextContent(/59\s*bicis/i);
    expect(resumen).toHaveTextContent(/20\s*patinetes/i);
    expect(resumen).toHaveTextContent(/8\s*estaciones/i);
  });

  it('[US-8] Plegar y desplegar un paso', async () => {
    instalarFetch(() => undefined);
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    const boton = paso(/elige estaci[oó]n/i);
    expect(boton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('heading', { name: 'Ágora' })).toBeInTheDocument();
    await user.click(boton);
    expect(paso(/elige estaci[oó]n/i)).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('heading', { name: 'Ágora' })).toBeNull();
    await user.click(paso(/elige estaci[oó]n/i));
    expect(paso(/elige estaci[oó]n/i)).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('heading', { name: 'Ágora' })).toBeInTheDocument();
  });

  it('[US-8] Pasos numerados en orden', async () => {
    instalarFetch(() => undefined);
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    const botones = screen
      .getAllByRole('button')
      .filter((b) => b.hasAttribute('aria-expanded'));
    const nombres = botones.map((b) => b.textContent ?? '');
    const i1 = nombres.findIndex((t) => /elige estaci[oó]n/i.test(t));
    const i2 = nombres.findIndex((t) => /elige veh[ií]culo/i.test(t));
    const i3 = nombres.findIndex((t) => /reserva o desbloquea/i.test(t));
    expect(i1).toBeGreaterThanOrEqual(0);
    expect(i2).toBeGreaterThan(i1);
    expect(i3).toBeGreaterThan(i2);
    expect(nombres[i1]).toMatch(/1/);
    expect(nombres[i2]).toMatch(/2/);
    expect(nombres[i3]).toMatch(/3/);
    expect(botones[i1]).toHaveAttribute('aria-expanded', 'true');
    expect(botones[i2]).toHaveAttribute('aria-expanded', 'true');
  });

  it('[US-8] De la estación a sus vehículos', async () => {
    instalarFetch((url) =>
      url.includes('/api/vehiculos') && url.includes('estacionId=ST-07') ? { status: 200, body: CPI } : undefined,
    );
    const user = userEvent.setup();
    render(<App />);
    const seccion = await screen.findByRole('region', { name: /estaciones/i });
    const tarjetas = await within(seccion).findAllByRole('listitem');
    const cpi = tarjetas.find((t) => within(t).queryByRole('heading', { name: 'CPI' }))!;
    await user.click(within(cpi).getByRole('button', { name: /ver veh[ií]culos/i }));
    await waitFor(() => expect(screen.getByLabelText('Estación')).toHaveValue('ST-07'));
    const lista = await screen.findByRole('region', { name: /veh[ií]culos/i });
    await waitFor(() => expect(within(lista).getAllByRole('listitem')).toHaveLength(6));
    for (const id of ['B-051', 'B-052', 'B-053', 'B-054', 'B-055', 'P-018']) {
      expect(lista).toHaveTextContent(id);
    }
    expect(paso(/elige veh[ií]culo/i)).toHaveAttribute('aria-expanded', 'true');
  });
});
