export type TipoVehiculoTarifa = 'BICI' | 'PATINETE';

export interface ParamsImporte {
  tipo: TipoVehiculoTarifa;
  /** Ya redondeado hacia arriba por la devolución; no se redondea aquí. */
  minutos: number;
  bono: 'BASICO' | 'PLUS' | null;
}

/** Importe en céntimos enteros, tarifa estándar (bono = null), sin tope. */
export function calcularImporte(p: ParamsImporte): number {
  if (p.bono !== null) {
    throw new Error('calcularImporte con bono no implementado (US-33)');
  }
  if (p.tipo === 'BICI') {
    return p.minutos <= 30 ? 0 : 50 * Math.ceil((p.minutos - 30) / 15);
  }
  return 50 + 15 * p.minutos;
}
