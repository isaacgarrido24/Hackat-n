import { DomainError } from './errors.js';
import type { Validator } from './rules.js';
import type { VehiculoFila } from './reservas.js';

export const BATERIA_MINIMA = 20;

/** R5: un patinete necesita al menos el 20 % de batería (nula = insuficiente). Las bicis no tienen límite. */
export const bateriaSuficiente: Validator<{ vehiculo: VehiculoFila }> = ({ vehiculo }) => {
  if (vehiculo.tipo !== 'PATINETE') return null;
  if (vehiculo.bateria !== null && vehiculo.bateria >= BATERIA_MINIMA) return null;
  const actual = vehiculo.bateria === null ? 'desconocida' : `${vehiculo.bateria} %`;
  return new DomainError('BATERIA_INSUFICIENTE', `Batería ${actual}, mínimo ${BATERIA_MINIMA} %`);
};

/** R11: un patinete gasta 1 punto de batería cada 3 minutos (ya redondeados hacia arriba), sin bajar de 0. */
export function bateriaTrasViaje(tipo: string, bateria: number | null, minutos: number): number | null {
  if (tipo !== 'PATINETE' || bateria === null) return bateria;
  return Math.max(0, bateria - Math.floor(minutos / 3));
}
