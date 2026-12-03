import { describe, expect, it } from 'vitest';
import { bonoVigente, calcularImporte } from './tarifas.js';

const bici = (minutos: number) => calcularImporte({ tipo: 'BICI', minutos, bono: null });
const patinete = (minutos: number) => calcularImporte({ tipo: 'PATINETE', minutos, bono: null });

describe('[US-31] tarifa estándar de bici', () => {
  it('[US-31] CA1 bici de 30 min es gratis', () => {
    expect(bici(30)).toBe(0);
  });
  it('[US-31] CA2 primer bloque de 15 min', () => {
    expect(bici(31)).toBe(50);
  });
  it('[US-31] CA3 bloques de 15 min o fracción (46 min = 2 bloques)', () => {
    expect(bici(46)).toBe(100);
  });
  it('[US-31] CA4 los segundos ya vienen redondeados (30 min 01 s llega como 31)', () => {
    expect(bici(31)).toBe(50);
  });
  it('[US-31] CA5 límite del segundo bloque (45 min = 1 bloque)', () => {
    expect(bici(45)).toBe(50);
  });
});

describe('[US-32] tarifa estándar de patinete', () => {
  it('[US-32] CA1 patinete de 10 min', () => {
    expect(patinete(10)).toBe(200);
  });
  it('[US-32] CA2 patinete de 1 min', () => {
    expect(patinete(1)).toBe(65);
  });
  it('[US-32] CA3 el patinete no tiene minutos gratis (5 min 01 s llega como 6)', () => {
    expect(patinete(6)).toBe(140);
  });
});

describe('[US-33] aplicar bono', () => {
  const imp = (tipo: 'BICI' | 'PATINETE', minutos: number, bono: 'BASICO' | 'PLUS' | null) =>
    calcularImporte({ tipo, minutos, bono });

  it('[US-33] CA1 bono PLUS en bici da 60 min gratis', () => {
    expect(imp('BICI', 90, 'PLUS')).toBe(100);
  });
  it('[US-33] CA2 bono PLUS en patinete da 50 % de descuento', () => {
    expect(imp('PATINETE', 10, 'PLUS')).toBe(100);
  });
  it('[US-33] CA3 bono caducado no se aplica', () => {
    const bonoAplicado = bonoVigente(
      [{ tipo: 'BONO_BASICO', desde: '2026-11-01', hasta: '2026-11-30' }],
      new Date('2026-12-01T08:10:00Z'),
    );
    expect(bonoAplicado).toBeNull();
    expect(imp('BICI', 60, bonoAplicado)).toBe(100);
  });
  it('[US-33] CA4 cuenta el bono del instante de inicio (zona Europe/Madrid)', () => {
    const bonoAplicado = bonoVigente(
      [{ tipo: 'BONO_PLUS', desde: '2026-12-14', hasta: '2026-12-14' }],
      new Date('2026-12-14T22:30:00Z'),
    );
    expect(bonoAplicado).toBe('PLUS');
    expect(imp('BICI', 60, bonoAplicado)).toBe(0);
  });
  it('[US-33] CA5 el bono cubre desde y hasta, ambos incluidos', () => {
    const bonos = [{ tipo: 'BONO_PLUS' as const, desde: '2026-11-15', hasta: '2026-12-14' }];
    expect(bonoVigente(bonos, new Date('2026-12-14T12:00:00Z'))).toBe('PLUS');
    expect(bonoVigente(bonos, new Date('2026-12-15T12:00:00Z'))).toBeNull();
  });
  it('[US-33] CA6 BONO_BASICO no cambia el patinete', () => {
    expect(imp('PATINETE', 10, 'BASICO')).toBe(200);
  });
  it('[US-33] CA7 el 50 % de PLUS redondea .5 hacia arriba', () => {
    expect(imp('PATINETE', 7, 'PLUS')).toBe(78);
  });
  it('[US-33] CA8 BONO_BASICO en bici da 60 min gratis', () => {
    expect(imp('BICI', 90, 'BASICO')).toBe(100);
  });
});
