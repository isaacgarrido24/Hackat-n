export type Semaforo = 'NORMAL' | 'VACIA' | 'LLENA';

export function etiquetaSemaforo(s: Semaforo): string {
  return s === 'LLENA' ? 'Llena' : s === 'VACIA' ? 'Vacía' : 'Normal';
}

/** Minutos transcurridos desde `inicio`, redondeando hacia arriba como la API (E2). */
export function minutosDesde(inicioIso: string, ahora: Date): number {
  return Math.max(0, Math.ceil((ahora.getTime() - new Date(inicioIso).getTime()) / 60000));
}

export interface FiltrosVehiculos { tipo: string; estacionId: string; bateriaMin: string; soloDisponibles: boolean }

/** Construye la query de GET /api/vehiculos a partir de los filtros de la pantalla; omite los vacíos. */
export function queryVehiculos(f: FiltrosVehiculos): string {
  const p = new URLSearchParams();
  if (f.tipo) p.set('tipo', f.tipo);
  if (f.estacionId) p.set('estacionId', f.estacionId);
  if (f.bateriaMin !== '') p.set('bateriaMin', f.bateriaMin);
  if (f.soloDisponibles) p.set('soloDisponibles', 'true');
  const q = p.toString();
  return q ? `?${q}` : '';
}
