import { DomainError } from './errors.js';

export type Validator<C> = (ctx: C, now: Date) => DomainError | null;

/** Ejecuta los validadores en orden y devuelve el primer error (o null). */
export function runRules<C>(validators: Validator<C>[], ctx: C, now: Date): DomainError | null {
  for (const v of validators) {
    const err = v(ctx, now);
    if (err) return err;
  }
  return null;
}
