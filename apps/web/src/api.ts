export type Semaforo = 'NORMAL' | 'LLENA' | 'VACIA';
export interface Estacion {
  id: string; nombre: string; capacidad: number;
  bicisDisponibles: number; patinetesDisponibles: number; docksLibres: number; semaforo: Semaforo;
}
export interface Vehiculo {
  id: string; tipo: 'BICI' | 'PATINETE'; estacionId: string | null; estado: string;
  bateria: number | null; reservable?: boolean; bateriaBaja?: boolean;
}
export interface Filtros { tipo: string; estacionId: string; bateriaMin: string; soloDisponibles: boolean }

export class ApiError extends Error {
  constructor(public code: string, message: string, public status: number) { super(message); }
}

async function llamar<T>(url: string, usuario: string, method = 'GET'): Promise<T> {
  const res = await fetch(url, { method, headers: { 'X-Usuario-Id': usuario } });
  let cuerpo: any = null;
  try { cuerpo = await res.json(); } catch { /* sin cuerpo */ }
  if (!res.ok) throw new ApiError(cuerpo?.code ?? 'ERROR', cuerpo?.message ?? 'Error', res.status);
  return cuerpo as T;
}

export const listarEstaciones = (u: string) => llamar<Estacion[]>('/api/estaciones', u);

export function listarVehiculos(u: string, f: Filtros) {
  const q = new URLSearchParams();
  if (f.tipo) q.set('tipo', f.tipo);
  if (f.estacionId) q.set('estacionId', f.estacionId);
  if (f.bateriaMin.trim() !== '') q.set('bateriaMin', f.bateriaMin.trim());
  if (f.soloDisponibles) q.set('soloDisponibles', 'true');
  const s = q.toString();
  return llamar<Vehiculo[]>('/api/vehiculos' + (s ? `?${s}` : ''), u);
}

export interface Reserva { id: string; expiraEn: string }
export interface Prestamo {
  codigo: string; vehiculoId?: string; estacionOrigenId?: string; estacionDestinoId?: string | null;
  inicio?: string; minutos?: number | null; estado?: string;
}
export interface RespuestaAccion { vehiculo: Vehiculo; reserva?: Reserva; prestamo?: Prestamo }

export const reservar = (u: string, id: string) =>
  llamar<RespuestaAccion>(`/api/vehiculos/${encodeURIComponent(id)}/reservar`, u, 'POST');
export const desbloquear = (u: string, id: string) =>
  llamar<RespuestaAccion>(`/api/vehiculos/${encodeURIComponent(id)}/desbloquear`, u, 'POST');

/** US-26: devolver el préstamo por su código público BC-XXXX en la estación elegida. */
export async function devolver(u: string, codigo: string, estacionId: string): Promise<RespuestaAccion> {
  const res = await fetch(`/api/prestamos/${encodeURIComponent(codigo)}/devolver`, {
    method: 'POST',
    headers: { 'X-Usuario-Id': u, 'Content-Type': 'application/json' },
    body: JSON.stringify({ estacionId }),
  });
  let cuerpo: any = null;
  try { cuerpo = await res.json(); } catch { /* sin cuerpo */ }
  if (!res.ok) throw new ApiError(cuerpo?.code ?? 'ERROR', cuerpo?.message ?? 'Error', res.status);
  return cuerpo as RespuestaAccion;
}
