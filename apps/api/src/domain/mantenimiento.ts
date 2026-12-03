import type { Db } from '../db/connection.js';

export const LIMITE_PRESTAMO_MS = 4 * 3600 * 1000;

const formato = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Madrid',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
  hourCycle: 'h23',
});

/** ISO 8601 con offset de Europe/Madrid (p. ej. 2026-12-01T13:10:00+01:00). */
export function isoMadrid(d: Date): string {
  const p = formato.formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '00';
  const local = Date.UTC(+g('year'), +g('month') - 1, +g('day'), +g('hour') % 24, +g('minute'), +g('second'));
  const offMin = Math.round((local - Math.floor(d.getTime() / 1000) * 1000) / 60000);
  const sign = offMin >= 0 ? '+' : '-';
  const a = Math.abs(offMin);
  const oh = String(Math.floor(a / 60)).padStart(2, '0');
  const om = String(a % 60).padStart(2, '0');
  return `${g('year')}-${g('month')}-${g('day')}T${String(+g('hour') % 24).padStart(2, '0')}:${g('minute')}:${g('second')}${sign}${oh}:${om}`;
}

export interface Marcado { codigo: string; excesoDesde: string }

/** Marca excedido los préstamos EN_CURSO con más de 4 h estrictas. Devuelve los recién marcados. */
export function marcarExcedidos(db: Db, now: Date): Marcado[] {
  const filas = db
    .prepare("SELECT id, codigo, inicio FROM prestamos WHERE estado = 'EN_CURSO' AND excedido = 0")
    .all() as { id: string; codigo: string; inicio: string }[];
  const upd = db.prepare('UPDATE prestamos SET excedido = 1 WHERE id = ?');
  const out: Marcado[] = [];
  for (const f of filas) {
    const exceso = new Date(new Date(f.inicio).getTime() + LIMITE_PRESTAMO_MS);
    if (now.getTime() > exceso.getTime()) {
      upd.run(f.id);
      out.push({ codigo: f.codigo, excesoDesde: isoMadrid(exceso) });
    }
  }
  return out;
}

export interface Caducada { id: string; vehiculoId: string; expiraEn: string }

/** Caduca las reservas ACTIVA con expira_en <= now y libera su vehículo si sigue RESERVADO. */
export function caducarReservas(db: Db, now: Date): Caducada[] {
  return db.transaction(() => {
    const filas = db
      .prepare("SELECT id, vehiculo_id, expira_en FROM reservas WHERE estado = 'ACTIVA'")
      .all() as { id: string; vehiculo_id: string; expira_en: string }[];
    const updR = db.prepare("UPDATE reservas SET estado = 'CADUCADA' WHERE id = ? AND estado = 'ACTIVA'");
    const updV = db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = ? AND estado = 'RESERVADO'");
    const out: Caducada[] = [];
    for (const f of filas) {
      if (new Date(f.expira_en).getTime() <= now.getTime()) {
        updR.run(f.id);
        updV.run(f.vehiculo_id);
        out.push({ id: f.id, vehiculoId: f.vehiculo_id, expiraEn: f.expira_en });
      }
    }
    return out;
  })();
}
