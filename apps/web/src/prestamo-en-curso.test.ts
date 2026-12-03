import { describe, expect, it } from 'vitest';
import { mensajeDeError } from './mensajes';
import { minutosDesde } from './PrestamoEnCurso';

describe('US-26: pantalla de préstamo en curso', () => {
  it('CA1: tiempo transcurrido redondeado hacia arriba como la API', () => {
    expect(minutosDesde('2026-12-01T08:40:00.000Z', new Date('2026-12-01T08:49:01.000Z'))).toBe(10);
    expect(minutosDesde('2026-12-01T08:40:00.000Z', new Date('2026-12-01T08:40:00.000Z'))).toBe(0);
  });
  it('CA3: aviso en castellano para ESTACION_LLENA', () => {
    expect(mensajeDeError({ code: 'ESTACION_LLENA', message: 'x' })).toMatch(/llena/);
  });
  it('avisos de la devolución: titular, estación no operativa y ya finalizado', () => {
    expect(mensajeDeError({ code: 'NO_ES_TITULAR' })).toMatch(/Solo quien/);
    expect(mensajeDeError({ code: 'ESTACION_NO_OPERATIVA' })).toMatch(/no está operativa/);
    expect(mensajeDeError({ code: 'PRESTAMO_YA_FINALIZADO' })).toMatch(/finalizado/);
  });
});
