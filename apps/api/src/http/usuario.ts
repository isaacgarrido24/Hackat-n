import type { RequestHandler } from 'express';
import type { Db } from '../db/connection.js';
import { DomainError } from '../domain/errors.js';

export type Rol = 'USUARIO' | 'OPERARIO' | 'GESTOR';
export interface UsuarioActual { id: string; rol: Rol }

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { usuario?: UsuarioActual }
  }
}

/** Resuelve X-Usuario-Id. Sin cabecera no hay usuario (las rutas que lo exijan decidirán). */
export function usuarioMiddleware(db: Db): RequestHandler {
  return (req, _res, next) => {
    const id = req.header('X-Usuario-Id');
    if (id === undefined) return next();
    const row = db.prepare('SELECT id, rol FROM usuarios WHERE id = ?').get(id) as UsuarioActual | undefined;
    if (!row) return next(new DomainError('VALIDACION', `Usuario de demo inexistente: ${id}`));
    req.usuario = row;
    next();
  };
}
