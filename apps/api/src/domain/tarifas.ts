import { hoyMadrid } from './bonos.js';

export type TipoVehiculoTarifa = 'BICI' | 'PATINETE';

export interface ParamsImporte {
  tipo: TipoVehiculoTarifa;
  /** Ya redondeado hacia arriba por la devolución; no se redondea aquí. */
  minutos: number;
  bono: 'BASICO' | 'PLUS' | null;
}

/** Importe en céntimos enteros, sin tope diario. */
export function calcularImporte(p: ParamsImporte): number {
  if (p.tipo === 'BICI') {
    const gratis = p.bono !== null ? 60 : 30;
    return p.minutos <= gratis ? 0 : 50 * Math.ceil((p.minutos - gratis) / 15);
  }
  const base = 50 + 15 * p.minutos;
  return p.bono === 'PLUS' ? Math.floor((base + 1) / 2) : base;
}

export interface BonoParaTarifa {
  tipo: 'BONO_BASICO' | 'BONO_PLUS';
  desde: string;
  hasta: string;
}

/** Bono vigente en el día (Europe/Madrid) del instante de inicio; null si ninguno. */
export function bonoVigente(bonos: BonoParaTarifa[], inicio: Date): 'BASICO' | 'PLUS' | null {
  const dia = hoyMadrid(inicio);
  const b = bonos.find((x) => x.desde <= dia && dia <= x.hasta);
  if (!b) return null;
  return b.tipo === 'BONO_PLUS' ? 'PLUS' : 'BASICO';
}
