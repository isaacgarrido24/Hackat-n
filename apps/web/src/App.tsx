import { useCallback, useEffect, useState } from 'react';
import { llamar } from './api';
import { mensajeError } from './mensajes';
import { etiquetaSemaforo, minutosDesde, queryVehiculos, type FiltrosVehiculos, type Semaforo } from './formato';

interface Estacion { id: string; nombre: string; capacidad: number; bicisDisponibles: number; patinetesDisponibles: number; docksLibres: number; semaforo: Semaforo }
interface Vehiculo { id: string; tipo: 'BICI' | 'PATINETE'; estacionId: string; estado: string; bateria: number | null; reservable: boolean; bateriaBaja: boolean }
interface Prestamo { codigo: string; vehiculoId: string; estacionOrigenId: string; estacionDestinoId: string | null; inicio: string; minutos: number | null; estado: string }

const USUARIOS = [
  { id: 'u1', nombre: 'Laia Ferrer' },
  { id: 'u2', nombre: 'Marc Soler' },
  { id: 'u3', nombre: 'Nerea Climent' },
];

type Aviso = { tipo: 'ok' | 'error'; texto: string } | null;

export function App() {
  const [usuarioId, setUsuarioId] = useState('u1');
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [filtros, setFiltros] = useState<FiltrosVehiculos>({ tipo: '', estacionId: '', bateriaMin: '', soloDisponibles: false });
  const [prestamos, setPrestamos] = useState<Record<string, Prestamo>>({});
  const [destino, setDestino] = useState('');
  const [aviso, setAviso] = useState<Aviso>(null);
  const [ahora, setAhora] = useState(new Date());

  const prestamo = prestamos[usuarioId];
  const nombreEstacion = (id: string | null) => estaciones.find((e) => e.id === id)?.nombre ?? id ?? '';

  const cargar = useCallback(async () => {
    const [e, v] = await Promise.all([
      llamar<Estacion[]>(usuarioId, '/estaciones'),
      llamar<Vehiculo[]>(usuarioId, `/vehiculos${queryVehiculos(filtros)}`),
    ]);
    if (e.ok) setEstaciones(e.data);
    if (v.ok) setVehiculos(v.data);
    else setAviso({ tipo: 'error', texto: mensajeError(v.code, v.message) });
  }, [usuarioId, filtros]);

  useEffect(() => { void cargar(); }, [cargar]);
  useEffect(() => { const t = setInterval(() => setAhora(new Date()), 15000); return () => clearInterval(t); }, []);

  async function reservar(id: string) {
    const r = await llamar<{ reserva: { expiraEn: string } }>(usuarioId, `/vehiculos/${id}/reservar`, { method: 'POST' });
    if (r.ok) setAviso({ tipo: 'ok', texto: `${id} reservado durante 10 minutos (hasta las ${new Date(r.data.reserva.expiraEn).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}).` });
    else setAviso({ tipo: 'error', texto: mensajeError(r.code, r.message) });
    void cargar();
  }

  async function desbloquear(id: string) {
    const r = await llamar<{ prestamo: Prestamo }>(usuarioId, `/vehiculos/${id}/desbloquear`, { method: 'POST' });
    if (r.ok) {
      setPrestamos((p) => ({ ...p, [usuarioId]: r.data.prestamo }));
      setAviso({ tipo: 'ok', texto: `${id} desbloqueado. ¡Buen viaje! Préstamo ${r.data.prestamo.codigo}.` });
    } else setAviso({ tipo: 'error', texto: mensajeError(r.code, r.message) });
    void cargar();
  }

  async function devolver() {
    if (!prestamo || !destino) return;
    const r = await llamar<{ prestamo: Prestamo }>(usuarioId, `/prestamos/${prestamo.codigo}/devolver`, { method: 'POST', body: { estacionId: destino } });
    if (r.ok) {
      setPrestamos((p) => ({ ...p, [usuarioId]: r.data.prestamo }));
      setAviso({ tipo: 'ok', texto: `Préstamo ${r.data.prestamo.codigo} finalizado: ${r.data.prestamo.minutos} min.` });
    } else setAviso({ tipo: 'error', texto: mensajeError(r.code, r.message) });
    void cargar();
  }

  const set = <K extends keyof FiltrosVehiculos>(k: K, v: FiltrosVehiculos[K]) => setFiltros((f) => ({ ...f, [k]: v }));

  return (
    <div className="app">
      <header>
        <h1>BiciCampus</h1>
        <label>
          Usuario de demo{' '}
          <select value={usuarioId} onChange={(e) => { setUsuarioId(e.target.value); setAviso(null); }}>
            {USUARIOS.map((u) => <option key={u.id} value={u.id}>{u.nombre} ({u.id})</option>)}
          </select>
        </label>
      </header>

      {aviso && <p role="alert" className={`aviso ${aviso.tipo}`}>{aviso.texto}</p>}

      {prestamo && (
        <section className="panel prestamo" aria-labelledby="t-prestamo">
          <h2 id="t-prestamo">{prestamo.estado === 'FINALIZADO' ? 'Préstamo finalizado' : 'Préstamo en curso'}</h2>
          <p>
            <b>{prestamo.codigo}</b> · Vehículo <b>{prestamo.vehiculoId}</b> · Desde <b>{nombreEstacion(prestamo.estacionOrigenId)}</b> ·{' '}
            {prestamo.estado === 'FINALIZADO'
              ? <>Devuelto en <b>{nombreEstacion(prestamo.estacionDestinoId)}</b> · <b>{prestamo.minutos} min</b></>
              : <>Tiempo: <b>{minutosDesde(prestamo.inicio, ahora)} min</b></>}
          </p>
          {prestamo.estado !== 'FINALIZADO' && (
            <div className="fila">
              <label>
                Devolver en{' '}
                <select value={destino} onChange={(e) => setDestino(e.target.value)}>
                  <option value="">Elige estación…</option>
                  {estaciones.map((e) => <option key={e.id} value={e.id}>{e.nombre} ({e.docksLibres} docks libres)</option>)}
                </select>
              </label>
              <button onClick={() => void devolver()} disabled={!destino}>Devolver</button>
            </div>
          )}
        </section>
      )}

      <section className="panel" aria-labelledby="t-estaciones">
        <h2 id="t-estaciones">Estaciones</h2>
        <table>
          <thead><tr><th>Estación</th><th>Bicis</th><th>Patinetes</th><th>Docks libres</th><th>Estado</th></tr></thead>
          <tbody>
            {estaciones.map((e) => (
              <tr key={e.id}>
                <td>{e.nombre}</td><td>{e.bicisDisponibles}</td><td>{e.patinetesDisponibles}</td>
                <td>Docks libres {e.docksLibres}</td>
                <td><span className={`semaforo ${e.semaforo}`}>{etiquetaSemaforo(e.semaforo)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel" aria-labelledby="t-vehiculos">
        <h2 id="t-vehiculos">Vehículos</h2>
        <form className="filtros" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="f-tipo">Tipo</label>
          <select id="f-tipo" value={filtros.tipo} onChange={(e) => set('tipo', e.target.value)}>
            <option value="">Todos</option><option value="BICI">Bici</option><option value="PATINETE">Patinete</option>
          </select>
          <label htmlFor="f-estacion">Estación</label>
          <select id="f-estacion" value={filtros.estacionId} onChange={(e) => set('estacionId', e.target.value)}>
            <option value="">Todas</option>
            {estaciones.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
          <label htmlFor="f-bateria">Batería ≥</label>
          <input id="f-bateria" type="number" min={0} max={100} value={filtros.bateriaMin} onChange={(e) => set('bateriaMin', e.target.value)} />
          <label htmlFor="f-disp"><input id="f-disp" type="checkbox" checked={filtros.soloDisponibles} onChange={(e) => set('soloDisponibles', e.target.checked)} /> Solo disponibles</label>
        </form>
        <ul className="vehiculos">
          {vehiculos.map((v) => (
            <li key={v.id}>
              <span className="vid">{v.id}</span>
              <span>{v.tipo === 'BICI' ? 'Bici' : 'Patinete'} · {nombreEstacion(v.estacionId)}</span>
              <span className={`estado ${v.estado}`}>{v.estado}</span>
              {v.bateria !== null && <span>Batería {v.bateria} %{v.bateriaBaja && <b className="baja"> · batería baja</b>}</span>}
              <span className="acciones">
                {v.reservable && <button onClick={() => void reservar(v.id)}>Reservar 10 min</button>}
                {(v.estado === 'DISPONIBLE' || v.estado === 'RESERVADO') && <button className="sec" onClick={() => void desbloquear(v.id)}>Desbloquear</button>}
              </span>
            </li>
          ))}
          {vehiculos.length === 0 && <li>No hay vehículos con esos filtros.</li>}
        </ul>
      </section>
    </div>
  );
}
