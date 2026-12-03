import { describe, expect, it } from 'vitest';
import { calcularImporte } from './tarifas.js';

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
