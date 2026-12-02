export type Clock = () => Date;

/** 2026-12-01 09:10 Europe/Madrid (CET, UTC+1) = 08:10Z. */
export const DEFAULT_TEST_NOW = new Date('2026-12-01T08:10:00.000Z');

export function testClock(iso?: string): Clock {
  const fixed = iso ? new Date(iso) : DEFAULT_TEST_NOW;
  return () => new Date(fixed.getTime());
}
