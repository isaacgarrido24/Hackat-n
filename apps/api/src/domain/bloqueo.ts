import { DomainError } from './errors.js';
import type { Validator } from './rules.js';
import type { VehiculoFila } from './reservas.js';

/** Puerto: E3 aporta la implementación real (sanciones). */
export interface BloqueoUsuarios { estaBloqueado(usuarioId: string, ahora: Date): boolean }

/** Implementación por defecto: nadie está bloqueado. */
export const sinBloqueos: BloqueoUsuarios = { estaBloqueado: () => false };

/** R3: un usuario bloqueado no puede reservar ni desbloquear. */
export const usuarioNoBloqueado: Validator<{ vehiculo: VehiculoFila; bloqueado?: boolean }> = ({ bloqueado }) =>
  bloqueado ? new DomainError('USUARIO_BLOQUEADO', 'Tu cuenta está bloqueada temporalmente') : null;
