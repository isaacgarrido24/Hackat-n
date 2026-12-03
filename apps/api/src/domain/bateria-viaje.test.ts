import { describe, expect, it } from 'vitest';
import { bateriaTrasViaje } from './bateria.js';

describe('[US-22] bateriaTrasViaje (R11)', () => {
  it('[US-22] CA1 patinete al 20 % tras 10 min queda en 17', () => {
    expect(bateriaTrasViaje('PATINETE', 20, 10)).toBe(17);
  });
  it('[US-22] CA2 patinete al 20 % tras 60 min queda en 0', () => {
    expect(bateriaTrasViaje('PATINETE', 20, 60)).toBe(0);
  });
  it('[US-22] CA3 patinete al 20 % tras 120 min queda en 0, nunca negativa', () => {
    expect(bateriaTrasViaje('PATINETE', 20, 120)).toBe(0);
  });
  it('[US-22] CA4 patinete al 96 % tras 2 min no cambia', () => {
    expect(bateriaTrasViaje('PATINETE', 96, 2)).toBe(96);
  });
  it('[US-22] CA5 bici con batería nula no cambia', () => {
    expect(bateriaTrasViaje('BICI', null, 40)).toBeNull();
  });
  it('[US-22] 3 min exactos gastan 1 punto', () => {
    expect(bateriaTrasViaje('PATINETE', 96, 3)).toBe(95);
  });
  it('[US-22] 5 min gastan 1 punto y 6 min gastan 2', () => {
    expect(bateriaTrasViaje('PATINETE', 50, 5)).toBe(49);
    expect(bateriaTrasViaje('PATINETE', 50, 6)).toBe(48);
  });
  it('[US-22] patinete con batería nula queda nulo', () => {
    expect(bateriaTrasViaje('PATINETE', null, 30)).toBeNull();
  });
});
