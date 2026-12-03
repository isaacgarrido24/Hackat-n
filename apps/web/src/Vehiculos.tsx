import type { Estacion, Filtros, Vehiculo } from './api';

interface Props {
  estaciones: Estacion[]; filtros: Filtros; onFiltros: (f: Filtros) => void;
  vehiculos: Vehiculo[]; error: string; onElegir: (v: Vehiculo) => void;
}

export function Vehiculos({ estaciones, filtros, onFiltros, vehiculos, error, onElegir }: Props) {
  const set = (p: Partial<Filtros>) => onFiltros({ ...filtros, ...p });
  return (
    <section aria-label="Vehículos">
      <h2>Vehículos</h2>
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
      {error && <p role="alert" className="error">{error}</p>}
      <ul className="vehiculos">
        {vehiculos.map((v) => (
          <li key={v.id}>
            <button type="button" onClick={() => onElegir(v)}>
              {`${v.id} · ${v.tipo === 'BICI' ? 'Bici' : 'Patinete'}`}
            </button>
            <span className="estado">{v.estado}</span>
            <span>{v.bateria === null ? 'Sin batería' : `Batería ${v.bateria}%`}</span>
            {v.bateriaBaja && <span className="aviso">batería baja</span>}
          </li>
        ))}
      </ul>
      {vehiculos.length === 0 && !error && <p>No hay vehículos con estos filtros.</p>}
    </section>
  );
}
