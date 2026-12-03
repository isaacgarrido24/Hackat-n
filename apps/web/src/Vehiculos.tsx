import type { Estacion, Filtros, Vehiculo } from './api';
import { Barra } from './Estaciones';

interface Props {
  estaciones: Estacion[]; filtros: Filtros; onFiltros: (f: Filtros) => void;
  vehiculos: Vehiculo[]; error: string; cargando: boolean; resaltado: string | null;
  onElegir: (v: Vehiculo) => void;
}

export function Vehiculos({ estaciones, filtros, onFiltros, vehiculos, error, cargando, resaltado, onElegir }: Props) {
  const set = (p: Partial<Filtros>) => onFiltros({ ...filtros, ...p });
  return (
    <section aria-label="Vehículos" className="bloque">
      <h2 className="bloque__titulo">Vehículos</h2>
      <div className="filtros">
        <label>Tipo
          <select value={filtros.tipo} onChange={(e) => set({ tipo: e.target.value })}>
            <option value="">Todos</option>
            <option value="BICI">BICI</option>
            <option value="PATINETE">PATINETE</option>
          </select>
        </label>
        <label>Estación
          <select value={filtros.estacionId} onChange={(e) => set({ estacionId: e.target.value })}>
            <option value="">Todas</option>
            {estaciones.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        </label>
        <label>Batería ≥
          <input type="number" min={0} max={100} value={filtros.bateriaMin}
            onChange={(e) => set({ bateriaMin: e.target.value })} />
        </label>
        <label className="check">
          <input type="checkbox" checked={filtros.soloDisponibles}
            onChange={(e) => set({ soloDisponibles: e.target.checked })} />
          Solo disponibles
        </label>
      </div>
      {error && <p role="alert" className="mensaje mensaje--error">{error}</p>}
      <ul className="rejilla">
        {vehiculos.map((v) => (
          <li key={v.id} className={`tarjeta tarjeta--vehiculo${resaltado === v.id ? ' resaltada' : ''}`}>
            <div className="tarjeta__cabecera">
              <button type="button" className="vehiculo__id" onClick={() => onElegir(v)}>
                {`${v.id} · ${v.tipo === 'BICI' ? 'Bici' : 'Patinete'}`}
              </button>
              <span className="estado">{v.estado}</span>
            </div>
            {v.bateria === null ? (
              <p className="tarjeta__cifras">Sin batería</p>
            ) : (
              <>
                <p className="tarjeta__cifras">Batería {v.bateria}%</p>
                <Barra valor={v.bateria} nivel={v.bateriaBaja ? 'alerta' : 'ok'} etiqueta="Nivel de carga" />
              </>
            )}
            {v.bateriaBaja && <span className="chip chip--alerta"><span aria-hidden="true">⚠</span> batería baja</span>}
          </li>
        ))}
      </ul>
      {cargando && !error && vehiculos.length === 0 && <p className="vacio">Cargando vehículos…</p>}
      {!cargando && vehiculos.length === 0 && !error && <p className="vacio">No hay vehículos con estos filtros.</p>}
    </section>
  );
}
