import { describe, expect, it } from 'vitest';
import { openDb, type Db } from '../db/connection.js';
import { seedDb } from '../db/seed.js';
import { docksLibres } from './docks.js';

function nuevaDb(): Db {
  const db = openDb(':memory:');
  seedDb(db);
  return db;
}

function vehiculoEn(db: Db, id: string, estacionId: string, estado: string): void {
  db.prepare('INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, NULL)').run(id, 'BICI', estacionId, estado);
}

describe('[US-21] docksLibres', () => {
  it('[US-21] CA4 ST-07 de la semilla (6 vehículos, capacidad 12) tiene 6 docks libres', () => {
    expect(docksLibres(nuevaDb(), 'ST-07')).toBe(6);
  });

  it('[US-21] CA4 Cuenta DISPONIBLE, RESERVADO y AVERIADO: 3 más dejan 3 libres', () => {
    const db = nuevaDb();
    vehiculoEn(db, 'B-T01', 'ST-07', 'DISPONIBLE');
    vehiculoEn(db, 'B-T02', 'ST-07', 'RESERVADO');
    vehiculoEn(db, 'B-T03', 'ST-07', 'AVERIADO');
    expect(docksLibres(db, 'ST-07')).toBe(3);
  });

  it('[US-21] CA5 No cuenta los EN_USO aunque conserven estacion_id', () => {
    const db = nuevaDb();
    vehiculoEn(db, 'B-T01', 'ST-07', 'EN_USO');
    vehiculoEn(db, 'B-T02', 'ST-07', 'EN_USO');
    expect(docksLibres(db, 'ST-07')).toBe(6);
  });

  it('[US-21] CA4 Estación completa: 0 docks libres', () => {
    const db = nuevaDb();
    for (let i = 1; i <= 6; i++) vehiculoEn(db, `B-T0${i}`, 'ST-07', 'DISPONIBLE');
    expect(docksLibres(db, 'ST-07')).toBe(0);
  });
});
