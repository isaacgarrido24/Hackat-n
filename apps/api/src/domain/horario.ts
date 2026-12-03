import { DomainError } from './errors.js';
import type { Validator } from './rules.js';

export const INICIO_SERVICIO_S = 7 * 3600;
export const FIN_SERVICIO_S = 22 * 3600;

const formato = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'Europe/Madrid',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

/** Hora, minuto y segundo locales en Europe/Madrid, independientes de la zona del servidor. */
export function horaLocalMadrid(now: Date): { hora: number; minuto: number; segundo: number } {
  const p = formato.formatToParts(now);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  return { hora: get('hour') % 24, minuto: get('minute'), segundo: get('second') };
}

/** R1: solo se opera en [07:00:00, 22:00:00) hora de Madrid. Genérico en el contexto. */
export const dentroDeServicio: Validator<unknown> = (_ctx, now) => {
  const { hora, minuto, segundo } = horaLocalMadrid(now);
  const s = hora * 3600 + minuto * 60 + segundo;
  return s >= INICIO_SERVICIO_S && s < FIN_SERVICIO_S
    ? null
    : new DomainError('FUERA_DE_SERVICIO', 'El servicio funciona de 07:00 a 22:00');
};
