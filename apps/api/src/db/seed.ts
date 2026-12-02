import type { Db } from './connection.js';

const USUARIOS = [
  ['u1', 'Laia Ferrer', 'USUARIO'],
  ['u2', 'Marc Soler', 'USUARIO'],
  ['u3', 'Nerea Climent', 'USUARIO'],
  ['u4', 'Pau Gisbert', 'OPERARIO'],
  ['u5', 'Joan Martí', 'GESTOR'],
] as const;

// id, nombre, capacidad, activa, bicis (desde, hasta), patinetes (desde, hasta)
const ESTACIONES: [string, string, number, number, [number, number] | null, [number, number] | null][] = [
  ['ST-01', 'Ágora', 16, 1, [1, 10], [1, 4]],
  ['ST-02', 'Biblioteca General', 14, 1, [11, 18], [5, 7]],
  ['ST-03', 'ETSINF', 14, 1, [19, 27], [8, 10]],
  ['ST-04', 'ETSID', 12, 1, [28, 34], [11, 12]],
  ['ST-05', 'ETSA', 12, 1, [35, 40], [13, 14]],
  ['ST-06', 'Área Deportiva', 16, 1, [41, 50], [15, 17]],
  ['ST-07', 'CPI', 12, 1, [51, 55], [18, 18]],
  ['ST-08', 'Acceso Camino de Vera', 16, 1, [56, 60], [19, 20]],
  ['ST-09', 'Cubos (en obras)', 8, 0, null, null],
];

const num = (prefix: string, n: number) => `${prefix}-${String(n).padStart(3, '0')}`;

function bateria(n: number): number {
  if (n <= 16) return 100 - 4 * (n - 1);
  return ({ 17: 20, 18: 19, 19: 10, 20: 5 } as Record<number, number>)[n]!;
}

/** Idempotente: vacía las tablas y las vuelve a cargar en una transacción. */
export function seedDb(db: Db): void {
  db.transaction(() => {
    for (const t of ['incidencias', 'bonos', 'prestamos', 'reservas', 'vehiculos', 'estaciones', 'usuarios']) {
      db.exec(`DELETE FROM ${t}`);
    }
    const insU = db.prepare('INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)');
    for (const u of USUARIOS) insU.run(...u);

    const insE = db.prepare('INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES (?, ?, ?, ?)');
    const insV = db.prepare(
      'INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, ?)',
    );
    for (const [id, nombre, cap, activa, bicis, pats] of ESTACIONES) {
      insE.run(id, nombre, cap, activa);
      if (bicis) {
        for (let n = bicis[0]; n <= bicis[1]; n++) {
          insV.run(num('B', n), 'BICI', id, n === 60 ? 'AVERIADO' : 'DISPONIBLE', null);
        }
      }
      if (pats) {
        for (let n = pats[0]; n <= pats[1]; n++) insV.run(num('P', n), 'PATINETE', id, 'DISPONIBLE', bateria(n));
      }
    }

    const insB = db.prepare('INSERT INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)');
    insB.run('BN-001', 'u2', 'BONO_PLUS', '2026-11-15', '2026-12-14');
    insB.run('BN-002', 'u3', 'BONO_BASICO', '2026-11-01', '2026-11-30');

    // Supuestos de u3 (design.md): 09:00-14:00 Europe/Madrid (CET = UTC+1), 300 min, B-001, ST-01.
    const insP = db.prepare(
      `INSERT INTO prestamos (id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
         inicio, fin, minutos, estado, excedido, importe_cent, recargo_cent, bono_aplicado)
       VALUES (?, ?, 'B-001', 'u3', 'ST-01', 'ST-01', ?, ?, 300, 'FINALIZADO', 1, 600, 500, 'BASICO')`,
    );
    insP.run('PR-SD01', 'BC-SD01', '2026-11-02T08:00:00.000Z', '2026-11-02T13:00:00.000Z');
    insP.run('PR-SD02', 'BC-SD02', '2026-11-20T08:00:00.000Z', '2026-11-20T13:00:00.000Z');

    db.prepare(
      `INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en)
       VALUES ('IN-001', 'B-060', 'u2', 'FRENOS', 'GRAVE', 'Freno trasero sin respuesta', 'ABIERTA', ?)`,
    ).run('2026-11-29T09:00:00.000Z');
  })();
}
