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

describe('Pantalla de flota (US-8)', () => {
  it('[US-8] CA1 Listado con cifras y semáforo', async () => {
    instalarFetch(() => undefined);
    render(<App />);
    const seccion = await screen.findByRole('region', { name: /estaciones/i });
    const filas = await within(seccion).findAllByRole('listitem');
    expect(filas).toHaveLength(8);
    expect(filas.map((f) => within(f).getByRole('heading').textContent)).toEqual(
      ESTACIONES.map((e) => e.nombre),
    );
    const agora = filas[0];
    expect(agora).toHaveTextContent('Ágora');
    expect(agora).toHaveTextContent(/10\s*bicis/i);
    expect(agora).toHaveTextContent(/4\s*patinetes/i);
    expect(agora).toHaveTextContent('Docks libres 2');
    expect(agora).toHaveTextContent('NORMAL');
  });

  it('[US-8] CA2 Filtros Tipo y Batería ≥', async () => {
    const f = instalarFetch((url) =>
      url.includes('/api/vehiculos') && url.includes('tipo=PATINETE') && url.includes('bateriaMin=20')
        ? { status: 200, body: PATINETES_20 }
        : undefined,
    );
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    await user.selectOptions(screen.getByLabelText('Tipo'), 'PATINETE');
    const bateria = screen.getByLabelText(/Batería/);
    await user.clear(bateria);
    await user.type(bateria, '20');
    const lista = await screen.findByRole('region', { name: /veh[ií]culos/i });
    await waitFor(() => expect(within(lista).getAllByRole('listitem')).toHaveLength(17));
    const ids = within(lista).getAllByRole('listitem').map((li) => li.textContent ?? '');
    expect(ids[0]).toContain('P-001');
    expect(ids[16]).toContain('P-017');
    const ultima = f.mock.calls.map((c) => String(c[0])).filter((u) => u.includes('/api/vehiculos')).at(-1)!;
    expect(ultima).toContain('tipo=PATINETE');
    expect(ultima).toContain('bateriaMin=20');
  });

  it('[US-8] CA3 Batería baja visible y no reservable', async () => {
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
    expect(within(lista).queryByRole('button', { name: /reservar/i })).toBeNull();
  });

  it('[US-8] CA4 Selector de usuario de demo', async () => {
    const f = instalarFetch(() => undefined);
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    expect(f.mock.calls.length).toBeGreaterThan(0);
    for (const c of f.mock.calls) expect(usuarioDe(c[1] as RequestInit)).toBe('u1');
    const selector = screen.getByLabelText(/usuario/i);
    expect(within(selector).getByRole('option', { name: /Marc Soler/ })).toHaveValue('u2');
    f.mockClear();
    await user.selectOptions(selector, 'u2');
    await user.selectOptions(screen.getByLabelText('Tipo'), 'BICI');
    await waitFor(() => expect(f.mock.calls.length).toBeGreaterThan(0));
    const ultima = f.mock.calls.at(-1)!;
    expect(usuarioDe(ultima[1] as RequestInit)).toBe('u2');
  });

  it('[US-8] CA5 Accesibilidad mínima de los filtros', async () => {
    instalarFetch(() => undefined);
    render(<App />);
    await screen.findByRole('region', { name: /estaciones/i });
    expect(screen.getByLabelText('Tipo')).toBeInTheDocument();
    expect(screen.getByLabelText('Estación')).toBeInTheDocument();
    expect(screen.getByLabelText(/Batería/)).toBeInTheDocument();
    expect(screen.getByLabelText('Solo disponibles')).toBeInTheDocument();
    expect(screen.getByLabelText(/usuario/i)).toBeInTheDocument();
  });
});

async function abrirFicha(user: ReturnType<typeof userEvent.setup>, id: string) {
  const lista = await screen.findByRole('region', { name: /veh[ií]culos/i });
  await within(lista).findByText(new RegExp(id));
  await user.click(within(lista).getByRole('button', { name: new RegExp(id) }));
  return screen.findByRole('region', { name: /ficha/i });
}

describe('Reservar y desbloquear (US-25)', () => {
  it('[US-25] CA1 Botones sobre vehículo disponible', async () => {
    instalarFetch(() => undefined);
    const user = userEvent.setup();
    render(<App />);
    const ficha = await abrirFicha(user, 'P-004');
    expect(ficha).toHaveTextContent('P-004');
    expect(ficha).toHaveTextContent('DISPONIBLE');
    expect(ficha).toHaveTextContent('88');
    expect(within(ficha).getByRole('button', { name: 'Reservar 10 min' })).toBeEnabled();
    expect(within(ficha).getByRole('button', { name: 'Desbloquear' })).toBeEnabled();
  });

  it('[US-25] CA2 Mensaje de error de batería', async () => {
    const f = instalarFetch((url, init) =>
      init?.method === 'POST' && url.endsWith('/api/vehiculos/P-018/desbloquear')
        ? { status: 409, body: { code: 'BATERIA_INSUFICIENTE', message: 'Batería insuficiente' } }
        : undefined,
    );
    const user = userEvent.setup();
    render(<App />);
    const ficha = await abrirFicha(user, 'P-018');
    await user.click(within(ficha).getByRole('button', { name: 'Desbloquear' }));
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/bater[ií]a/i);
    expect(aviso.textContent).not.toContain('BATERIA_INSUFICIENTE');
    expect(f.mock.calls.some((c) => String(c[0]).endsWith('/api/vehiculos/P-018/desbloquear'))).toBe(true);
  });

  it('[US-25] CA3 Mensaje de error de horario', async () => {
    instalarFetch((url, init) =>
      init?.method === 'POST' && url.endsWith('/api/vehiculos/P-004/reservar')
        ? { status: 409, body: { code: 'FUERA_DE_SERVICIO', message: 'Fuera de servicio' } }
        : undefined,
    );
    const user = userEvent.setup();
    render(<App />);
    const ficha = await abrirFicha(user, 'P-004');
    await user.click(within(ficha).getByRole('button', { name: 'Reservar 10 min' }));
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/servicio|horario/i);
    expect(aviso.textContent).not.toContain('FUERA_DE_SERVICIO');
  });

  it('[US-25] CA4 Mensaje de reserva caducada', async () => {
    instalarFetch((url, init) =>
      init?.method === 'POST' && url.endsWith('/api/vehiculos/P-004/desbloquear')
        ? { status: 409, body: { code: 'RESERVA_CADUCADA', message: 'Reserva caducada' } }
        : undefined,
    );
    const user = userEvent.setup();
    render(<App />);
    const ficha = await abrirFicha(user, 'P-004');
    await user.click(within(ficha).getByRole('button', { name: 'Desbloquear' }));
    const aviso = await screen.findByRole('alert');
    expect(aviso.textContent).toMatch(/caduc/i);
    expect(aviso.textContent).not.toContain('RESERVA_CADUCADA');
  });
});
