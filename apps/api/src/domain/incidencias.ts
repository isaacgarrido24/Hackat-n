import type { Db } from '../db/connection.js';
import { DomainError } from './errors.js';

export const TIPOS_INCIDENCIA = ['FRENOS', 'PINCHAZO', 'BATERIA', 'LUCES', 'CADENA', 'OTRO'] as const;
export type TipoIncidencia = (typeof TIPOS_INCIDENCIA)[number];
export type Gravedad = 'GRAVE' | 'LEVE';

export interface Incidencia {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: TipoIncidencia;
  gravedad: Gravedad;
  descripcion: string;
  estado: 'ABIERTA';
  creadaEn: string;
  resueltaEn: null;
}

/** La gravedad se deriva del tipo: FRENOS y PINCHAZO son GRAVE, el resto LEVE. */
export function gravedadDeTipo(tipo: TipoIncidencia): Gravedad {
  return tipo === 'FRENOS' || tipo === 'PINCHAZO' ? 'GRAVE' : 'LEVE';
}

export const DESCRIPCION_MIN = 5;
export const DESCRIPCION_MAX = 200;

/** R1: la descripción es obligatoria; se recorta y debe tener entre 5 y 200 caracteres Unicode. */
export function validarDescripcion(descripcion: unknown): string {
  const texto = typeof descripcion === 'string' ? descripcion.trim() : null;
  const largo = texto === null ? 0 : Array.from(texto).length;
  if (texto === null || largo < DESCRIPCION_MIN || largo > DESCRIPCION_MAX) {
    throw new DomainError(
      'DESCRIPCION_INVALIDA',
      `La descripción es obligatoria y debe tener entre ${DESCRIPCION_MIN} y ${DESCRIPCION_MAX} caracteres`,
    );
  }
  return texto;
}

export function reportarIncidencia(
  db: Db,
  now: Date,
  vehiculoId: string,
  usuarioId: string,
  { tipo, descripcion: descripcionEntrada }: { tipo: TipoIncidencia; descripcion?: unknown },
): Incidencia {
  const descripcion = validarDescripcion(descripcionEntrada);
  return db.transaction(() => {
    const vehiculo = db.prepare('SELECT id, tipo FROM vehiculos WHERE id = ?').get(vehiculoId) as
      | { id: string; tipo: string }
      | undefined;
    if (!vehiculo) throw new DomainError('NO_ENCONTRADO', `Vehículo no encontrado: ${vehiculoId}`);
    // R2: BATERIA solo aplica a patinetes.
    if (tipo === 'BATERIA' && vehiculo.tipo !== 'PATINETE') {
      throw new DomainError('TIPO_NO_APLICABLE', 'El tipo BATERIA solo se puede reportar sobre un patinete');
    }
    const max = db
      .prepare("SELECT COALESCE(MAX(CAST(SUBSTR(id, 4) AS INTEGER)), 0) m FROM incidencias WHERE id LIKE 'IN-%'")
      .get() as { m: number };
    const incidencia: Incidencia = {
      id: `IN-${String(max.m + 1).padStart(3, '0')}`,
      vehiculoId,
      usuarioId,
      tipo,
      gravedad: gravedadDeTipo(tipo),
      descripcion,
      estado: 'ABIERTA',
      creadaEn: now.toISOString(),
      resueltaEn: null,
    };
    db.prepare(
      'INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES (?,?,?,?,?,?,?,?,?)',
    ).run(incidencia.id, vehiculoId, usuarioId, tipo, incidencia.gravedad, descripcion, incidencia.estado, incidencia.creadaEn, null);
    return incidencia;
  })();
}
