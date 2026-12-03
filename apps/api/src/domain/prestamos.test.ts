import { describe, expect, it } from 'vitest';
import { openDb } from '../db/connection.js';
import { createSchema } from '../db/schema.js';
import { seedDb } from '../db/seed.js';
import { runRules } from './rules.js';
import { codigoAleatorio, desbloquearVehiculo, generarCodigoPrestamo, validadoresDesbloquear, type ReservaFila } from './prestamos.js';
import type { VehiculoFila } from './reservas.js';

const v = (estado: string): VehiculoFila => ({ id: 'P-002', tipo: 'PATINETE', estacion_id: 'ST-01', estado, bateria: 90 });
const res = (usuario: string): ReservaFila => ({ id: 'R-1', vehiculo_id: 'P-002', usuario_id: usuario, estado: 'ACTIVA' });
const run = (estado: string, reservaActiva: ReservaFila | null) =>
  runRules(validadoresDesbloquear, { vehiculo: v(estado), usuarioId: 'u1', reservaActiva }, new Date())?.code ?? null;

describe('[US-12] validadores de desbloquear', () => {
  it('DISPONIBLE pasa', () => expect(run('DISPONIBLE', null)).toBeNull());
  it('RESERVADO propio pasa', () => expect(run('RESERVADO', res('u1'))).toBeNull());
  it('RESERVADO ajeno -> VEHICULO_NO_DISPONIBLE', () => expect(run('RESERVADO', res('u2'))).toBe('VEHICULO_NO_DISPONIBLE'));
  it('RESERVADO sin reserva activa -> VEHICULO_NO_DISPONIBLE', () => expect(run('RESERVADO', null)).toBe('VEHICULO_NO_DISPONIBLE'));
  it.each(['EN_USO', 'AVERIADO'])('%s -> VEHICULO_NO_DISPONIBLE', (e) => expect(run(e, null)).toBe('VEHICULO_NO_DISPONIBLE'));
});

describe('[US-12] código de préstamo', () => {
  it('formato BC-XXXX', () => {
    for (let i = 0; i < 50; i++) expect(codigoAleatorio()).toMatch(/^BC-[A-Z0-9]{4}$/);
  });
  it('reintenta ante colisión con BC-7K3Q', () => {
    const db = openDb(':memory:');
    createSchema(db);
    seedDb(db);
    db.prepare(
      `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, inicio, estado)
       VALUES ('PR-X', 'BC-7K3Q', 'B-002', 'u3', 'ST-01', '2026-11-30T08:00:00.000Z', 'FINALIZADO')`,
    ).run();
    const cola = ['BC-7K3Q', 'BC-7K3Q', 'BC-9Z9Z'];
    expect(generarCodigoPrestamo(db, () => cola.shift()!)).toBe('BC-9Z9Z');
    expect(cola).toHaveLength(0);
  });
});

describe('[US-12] desbloquearVehiculo', () => {
  it('crea préstamo EN_CURSO, vehículo EN_USO y consume la reserva con el reloj dado', () => {
    const db = openDb(':memory:');
    createSchema(db);
    seedDb(db);
    db.prepare("UPDATE vehiculos SET estado='RESERVADO' WHERE id='P-002'").run();
    db.prepare("INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES ('R-9','P-002','u1','2026-12-01T08:10:00.000Z','2026-12-01T08:20:00.000Z','ACTIVA')").run();
    const now = new Date('2026-12-01T08:15:00.000Z');
    const out = desbloquearVehiculo(db, now, 'P-002', 'u1');
    expect(out.vehiculo.estado).toBe('EN_USO');
    expect(out.prestamo).toMatchObject({ estado: 'EN_CURSO', inicio: now.toISOString(), fin: null, minutos: null, excedido: false, estacionDestinoId: null });
    expect((db.prepare("SELECT estado FROM reservas WHERE id='R-9'").get() as { estado: string }).estado).toBe('CONSUMIDA');
  });
});
