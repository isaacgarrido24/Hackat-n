import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { DomainError, statusFor } from '../domain/errors.js';

export const noEncontrado: RequestHandler = (_req, res) => {
  res.status(404).json({ code: 'NO_ENCONTRADO', message: 'Recurso no encontrado' });
};

export const manejadorErrores: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof DomainError) {
    res.status(statusFor(err.code)).json({ code: err.code, message: err.message });
  } else if (err instanceof ZodError) {
    res.status(422).json({ code: 'VALIDACION', message: err.issues.map((i) => i.message).join('; ') });
  } else if (err?.type === 'entity.parse.failed') {
    res.status(422).json({ code: 'VALIDACION', message: 'JSON inválido' });
  } else {
    console.error(err);
    res.status(500).json({ code: 'ERROR_INTERNO', message: 'Error interno' });
  }
};
