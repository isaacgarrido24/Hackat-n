import { DomainError } from './errors.js';
import { runRules, type Validator } from './rules.js';

export type TipoBono = 'BASICO' | 'PLUS';
export interface BonoExistente { desde: string; hasta: string }

const DIA_MS = 86_400_000;

/** Fecha de hoy (YYYY-MM-DD) en Europe/Madrid según el reloj. */
export function hoyMadrid(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(now);
}

/** Último día del bono: desde + 29 días (30 días con extremos incluidos). */
export function calcularHasta(desde: string): string {
  const t = Date.parse(`${desde}T00:00:00Z`) + 29 * DIA_MS;
  return new Date(t).toISOString().slice(0, 10);
}

export function solapa(a: BonoExistente, b: BonoExistente): boolean {
  return a.desde <= b.hasta && a.hasta >= b.desde;
}

export interface CtxContratar {
  usuarioId: string;
  actorId: string | undefined;
  desde: string;
  hasta: string;
  existentes: BonoExistente[];
}

const titular: Validator<CtxContratar> = (c) =>
  c.actorId === c.usuarioId ? null : new DomainError('NO_ES_TITULAR', 'Solo el titular puede contratar su bono');

const fecha: Validator<CtxContratar> = (c, now) =>
  c.desde >= hoyMadrid(now) ? null : new DomainError('FECHA_NO_PERMITIDA', 'La fecha de inicio no puede ser anterior a hoy');

const solapamiento: Validator<CtxContratar> = (c) =>
  c.existentes.some((e) => solapa(e, { desde: c.desde, hasta: c.hasta }))
    ? new DomainError('BONO_YA_ACTIVO', 'Ya hay un bono que se solapa con ese periodo')
    : null;

export function validarContratacion(ctx: CtxContratar, now: Date): DomainError | null {
  return runRules([titular, fecha, solapamiento], ctx, now);
}
