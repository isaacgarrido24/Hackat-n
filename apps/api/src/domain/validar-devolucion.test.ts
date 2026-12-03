import { describe, expect, it } from 'vitest';
import { estacionConDock, estacionOperativa, soloTitular, validadoresDevolver } from './prestamos.js';

const NOW = new Date('2026-12-01T08:50:00.000Z');
const prestamo = {
  id: 'PR-T1', codigo: 'BC-T001', vehiculo_id: 'B-001', usuario_id: 'u1', estacion_origen_id: 'ST-01',
  inicio: '2026-12-01T08:10:00.000Z', estado: 'EN_CURSO',
};
const vehiculo = { id: 'B-001', tipo: 'BICI', estacion_id: 'ST-01', estado: 'EN_USO', bateria: null };
const estacionActiva = { id: 'ST-05', nombre: 'ETSA', capacidad: 12, activa: 1 };
const base = { prestamo, vehiculo, usuarioId: 'u1', estacionId: 'ST-05', estacion: estacionActiva, docksLibres: 3 };

describe('[US-21] validadores de devolución', () => {
  it('[US-21] CA1 soloTitular: el titular pasa', () => {
    expect(soloTitular(base, NOW)).toBeNull();
  });

  it('[US-21] CA1 soloTitular: otro usuario da NO_ES_TITULAR', () => {
    expect(soloTitular({ ...base, usuarioId: 'u2' }, NOW)).toMatchObject({ code: 'NO_ES_TITULAR' });
  });

  it('[US-21] CA2 estacionOperativa: estación activa pasa', () => {
    expect(estacionOperativa(base, NOW)).toBeNull();
  });

  it('[US-21] CA2 estacionOperativa: estación inactiva da ESTACION_NO_OPERATIVA', () => {
    const ctx = { ...base, estacionId: 'ST-09', estacion: { id: 'ST-09', nombre: 'Cubos (en obras)', capacidad: 8, activa: 0 } };
    expect(estacionOperativa(ctx, NOW)).toMatchObject({ code: 'ESTACION_NO_OPERATIVA' });
  });

  it('[US-21] CA3 estacionOperativa: estación inexistente (null) da ESTACION_NO_OPERATIVA', () => {
    expect(estacionOperativa({ ...base, estacionId: 'ST-99', estacion: null }, NOW)).toMatchObject({ code: 'ESTACION_NO_OPERATIVA' });
  });

  it('[US-21] CA4 estacionConDock: 0 docks libres da ESTACION_LLENA', () => {
    expect(estacionConDock({ ...base, docksLibres: 0 }, NOW)).toMatchObject({ code: 'ESTACION_LLENA' });
  });

  it('[US-21] CA5 estacionConDock: 1 dock libre pasa', () => {
    expect(estacionConDock({ ...base, docksLibres: 1 }, NOW)).toBeNull();
  });

  it('[US-21] CA6 CA7 CA8 validadoresDevolver contiene R7, R8, R9 en ese orden', () => {
    expect(validadoresDevolver).toEqual([soloTitular, estacionOperativa, estacionConDock]);
  });
});
