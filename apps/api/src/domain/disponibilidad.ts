import { ESTADOS_PRESENTES } from './vehiculo-estados.js';

export type Semaforo = 'VACIA' | 'NORMAL' | 'LLENA';

export interface Disponibilidad {
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: Semaforo;
}

/** E1 R2, R3, R4. `vehiculos` son los de la estación; se filtra por estado, no solo por estación. */
export function disponibilidad(capacidad: number, vehiculos: { tipo: string; estado: string }[]): Disponibilidad {
  const presentes = vehiculos.filter((v) => (ESTADOS_PRESENTES as readonly string[]).includes(v.estado));
  const disp = presentes.filter((v) => v.estado === 'DISPONIBLE');
  const docksLibres = capacidad - presentes.length;
  return {
    bicisDisponibles: disp.filter((v) => v.tipo === 'BICI').length,
    patinetesDisponibles: disp.filter((v) => v.tipo === 'PATINETE').length,
    docksLibres,
    semaforo: semaforo(docksLibres, disp.length),
  };
}

export function semaforo(docksLibres: number, disponibles: number): Semaforo {
  if (docksLibres === 0) return 'LLENA';
  if (disponibles === 0) return 'VACIA';
  return 'NORMAL';
}
