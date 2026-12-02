export type ErrorCode = string;

const CODIGOS_422 = new Set(['DESCRIPCION_INVALIDA', 'FECHA_NO_PERMITIDA', 'TIPO_NO_APLICABLE', 'VALIDACION']);

export class DomainError extends Error {
  constructor(public readonly code: ErrorCode, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export function statusFor(code: ErrorCode): number {
  if (CODIGOS_422.has(code)) return 422;
  if (code === 'NO_ENCONTRADO') return 404;
  return 409;
}
