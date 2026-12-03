import { describe, expect, it } from 'vitest';
import { mensajeError } from './mensajes';
import { etiquetaSemaforo, minutosDesde, queryVehiculos } from './formato';

describe('US-25 y US-26: avisos de error en castellano', () => {
  it('US-25 CA2: BATERIA_INSUFICIENTE', () => {
    expect(mensajeError('BATERIA_INSUFICIENTE')).toMatch(/Batería insuficiente/);
  });
  it('US-25 CA3: FUERA_DE_SERVICIO', () => {
    expect(mensajeError('FUERA_DE_SERVICIO')).toMatch(/07:00 a 22:00/);
  });
  it('US-25 CA4: RESERVA_CADUCADA', () => {
    expect(mensajeError('RESERVA_CADUCADA')).toMatch(/caducado/);
  });
  it('US-26 CA3: ESTACION_LLENA', () => {
    expect(mensajeError('ESTACION_LLENA')).toMatch(/llena/);
  });
  it('código desconocido: usa el message de la API', () => {
    expect(mensajeError('OTRO', 'detalle')).toBe('detalle');
  });
});

describe('US-8: presentación de estaciones y filtros', () => {
  it('CA1: etiqueta del semáforo', () => {
    expect(etiquetaSemaforo('NORMAL')).toBe('Normal');
    expect(etiquetaSemaforo('VACIA')).toBe('Vacía');
    expect(etiquetaSemaforo('LLENA')).toBe('Llena');
  });
  it('CA2: Tipo = PATINETE y Batería ≥ 20 construyen la query', () => {
    expect(queryVehiculos({ tipo: 'PATINETE', estacionId: '', bateriaMin: '20', soloDisponibles: false })).toBe('?tipo=PATINETE&bateriaMin=20');
  });
  it('CA3: Estación = CPI y Tipo = PATINETE', () => {
    expect(queryVehiculos({ tipo: 'PATINETE', estacionId: 'ST-07', bateriaMin: '', soloDisponibles: false })).toBe('?tipo=PATINETE&estacionId=ST-07');
  });
  it('sin filtros no añade query; Solo disponibles se envía como true', () => {
    expect(queryVehiculos({ tipo: '', estacionId: '', bateriaMin: '', soloDisponibles: false })).toBe('');
    expect(queryVehiculos({ tipo: '', estacionId: '', bateriaMin: '', soloDisponibles: true })).toBe('?soloDisponibles=true');
  });
});

describe('US-26 CA1: tiempo transcurrido del préstamo', () => {
  it('redondea hacia arriba como la API', () => {
    expect(minutosDesde('2026-12-01T08:40:00.000Z', new Date('2026-12-01T08:49:01.000Z'))).toBe(10);
    expect(minutosDesde('2026-12-01T08:40:00.000Z', new Date('2026-12-01T08:40:00.000Z'))).toBe(0);
  });
});
