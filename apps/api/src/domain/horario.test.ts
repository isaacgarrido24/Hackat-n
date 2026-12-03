import { describe, expect, it } from 'vitest';
import { dentroDeServicio, horaLocalMadrid } from './horario.js';

const fuera = (iso: string) => dentroDeServicio({}, new Date(iso))?.code;

describe('horario de servicio (unidad)', () => {
  it('límites en invierno (CET, UTC+1)', () => {
    expect(fuera('2026-12-01T05:59:00Z')).toBe('FUERA_DE_SERVICIO'); // 06:59
    expect(fuera('2026-12-01T06:00:00Z')).toBeUndefined(); // 07:00
    expect(fuera('2026-12-01T20:59:00Z')).toBeUndefined(); // 21:59
    expect(fuera('2026-12-01T21:00:00Z')).toBe('FUERA_DE_SERVICIO'); // 22:00:00
    expect(fuera('2026-12-01T21:05:00Z')).toBe('FUERA_DE_SERVICIO'); // 22:05
  });
  it('21:59:59 dentro', () => {
    expect(fuera('2026-12-01T20:59:59Z')).toBeUndefined();
  });
  it('verano (CEST, UTC+2)', () => {
    expect(fuera('2026-07-01T19:30:00Z')).toBeUndefined(); // 21:30
    expect(fuera('2026-07-01T20:30:00Z')).toBe('FUERA_DE_SERVICIO'); // 22:30
    expect(horaLocalMadrid(new Date('2026-07-01T19:30:00Z'))).toEqual({ hora: 21, minuto: 30, segundo: 0 });
  });
  it('invierno: hora local', () => {
    expect(horaLocalMadrid(new Date('2026-12-01T20:30:00Z'))).toEqual({ hora: 21, minuto: 30, segundo: 0 });
  });
  it('medianoche local es hora 0, no 24', () => {
    expect(horaLocalMadrid(new Date('2026-12-01T23:00:00Z')).hora).toBe(0);
  });
});
