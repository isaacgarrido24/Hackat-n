import { describe, expect, it } from 'vitest';
import { calcularCargo, pagadoEnDia } from './tarifas.js';

const cargo = (
  tipo: 'BICI' | 'PATINETE',
  minutos: number,
  pagadoHoyCent: number,
  opts: { bono?: 'BASICO' | 'PLUS' | null; excedido?: boolean } = {},
) =>
  calcularCargo({
    tipo,
    minutos,
    bono: opts.bono ?? null,
    pagadoHoyCent,
    excedido: opts.excedido ?? false,
  });

describe('[US-34] tope diario de tarifa', () => {
  it('[US-34] CA1 el viaje se limita a lo que falta hasta el tope', () => {
    expect(cargo('PATINETE', 10, 500).importeCent).toBe(100);
  });
  it('[US-34] CA2 límite exacto: se llega justo a 6,00 €', () => {
    const r = cargo('PATINETE', 10, 400);
    expect(r.importeCent).toBe(200);
    expect(400 + r.importeCent).toBe(600);
  });
  it('[US-34] CA3 con el tope agotado el viaje cuesta 0', () => {
    expect(cargo('PATINETE', 10, 600).importeCent).toBe(0);
  });
  it('[US-34] CA4 el día es el de la devolución (Madrid)', () => {
    const fin = new Date('2026-11-30T23:50:00Z'); // 1-dic 00:50 Madrid
    const pagado = pagadoEnDia(
      [{ fin: new Date('2026-11-30T10:00:00Z'), importeCent: 600 }],
      fin,
    );
    expect(pagado).toBe(0);
    expect(cargo('BICI', 60, pagado).importeCent).toBe(100);
  });
  it('[US-34] CA5 el importe es el de después de bono y tope', () => {
    const r = cargo('PATINETE', 10, 500, { bono: 'PLUS' });
    expect(r.importeCent).toBe(100);
    expect(r.bonoAplicado).toBe('PLUS');
  });
  it('[US-34] el cambio de día se evalúa en Madrid', () => {
    const fin = new Date('2026-11-30T23:50:00Z'); // 1-dic 00:50 Madrid
    const prestamos = [
      { fin: new Date('2026-11-30T22:30:00Z'), importeCent: 300 }, // 30-nov 23:30 Madrid
      { fin: new Date('2026-11-30T23:30:00Z'), importeCent: 200 }, // 1-dic 00:30 Madrid
    ];
    expect(pagadoEnDia(prestamos, fin)).toBe(200);
  });
});

describe('[US-35] recargo por exceso de 4 h', () => {
  it('[US-35] CA1 recargo tras el tope', () => {
    const r = cargo('BICI', 260, 0, { excedido: true });
    expect(r.importeCent).toBe(600);
    expect(r.recargoCent).toBe(500);
    expect(r.importeCent + r.recargoCent).toBe(1100);
  });
  it('[US-35] CA2 el recargo no cuenta para el tope', () => {
    const fin = new Date('2026-12-01T12:00:00Z');
    const primero = cargo('BICI', 260, 0, { excedido: true });
    const pagado = pagadoEnDia([{ fin, importeCent: primero.importeCent }], fin);
    expect(pagado).toBe(600);
    const r = cargo('BICI', 60, pagado);
    expect(r.importeCent).toBe(0);
    expect(r.recargoCent).toBe(0);
  });
  it('[US-35] CA3 sin exceso no hay recargo', () => {
    expect(cargo('BICI', 239, 0).recargoCent).toBe(0);
  });
});
