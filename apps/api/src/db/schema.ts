import type { Db } from './connection.js';

export const TABLAS = ['usuarios', 'estaciones', 'vehiculos', 'reservas', 'prestamos', 'bonos', 'incidencias'] as const;

export function createSchema(db: Db): void {
  db.exec(`
CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY, nombre TEXT NOT NULL, rol TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS estaciones (
  id TEXT PRIMARY KEY, nombre TEXT NOT NULL, capacidad INTEGER NOT NULL CHECK (capacidad > 0),
  activa INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS vehiculos (
  id TEXT PRIMARY KEY, tipo TEXT NOT NULL,
  estacion_id TEXT REFERENCES estaciones(id),
  estado TEXT NOT NULL, bateria INTEGER
);
CREATE TABLE IF NOT EXISTS reservas (
  id TEXT PRIMARY KEY,
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  creada_en TEXT NOT NULL, expira_en TEXT NOT NULL, estado TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS prestamos (
  id TEXT PRIMARY KEY, codigo TEXT NOT NULL UNIQUE,
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  estacion_origen_id TEXT NOT NULL REFERENCES estaciones(id),
  estacion_destino_id TEXT REFERENCES estaciones(id),
  inicio TEXT NOT NULL, fin TEXT, minutos INTEGER,
  estado TEXT NOT NULL, excedido INTEGER NOT NULL DEFAULT 0,
  importe_cent INTEGER NOT NULL DEFAULT 0, recargo_cent INTEGER NOT NULL DEFAULT 0,
  bono_aplicado TEXT
);
CREATE TABLE IF NOT EXISTS bonos (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  tipo TEXT NOT NULL, desde TEXT NOT NULL, hasta TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS incidencias (
  id TEXT PRIMARY KEY,
  vehiculo_id TEXT NOT NULL REFERENCES vehiculos(id),
  usuario_id TEXT NOT NULL REFERENCES usuarios(id),
  tipo TEXT NOT NULL, gravedad TEXT NOT NULL, descripcion TEXT NOT NULL,
  estado TEXT NOT NULL, creada_en TEXT NOT NULL, resuelta_en TEXT
);
`);
}
