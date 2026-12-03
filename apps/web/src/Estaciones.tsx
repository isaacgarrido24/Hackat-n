import type { Estacion } from './api';

export function Barra({ valor, max = 100, nivel, etiqueta }: { valor: number; max?: number; nivel: 'ok' | 'aviso' | 'alerta'; etiqueta: string }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (valor / max) * 100)) : 0;
  return (
    <div className="barra" role="progressbar" aria-label={etiqueta}
      aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor}>
      <div className={`barra__relleno barra__relleno--${nivel}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const ICONO = { NORMAL: '✔', LLENA: '■', VACIA: '○' } as const;
const NIVEL = { NORMAL: 'ok', LLENA: 'alerta', VACIA: 'aviso' } as const;

interface Props { estaciones: Estacion[]; error: string; cargando: boolean; resaltada: string | null; onVer: (id: string) => void }

export function Estaciones({ estaciones, error, cargando, resaltada, onVer }: Props) {
  return (
    <section aria-label="Estaciones" className="bloque">
      {error && <p role="alert" className="mensaje mensaje--error">{error}</p>}
      {cargando && !error && <p className="vacio">Cargando estaciones…</p>}
      <ul className="rejilla">
        {estaciones.map((e) => (
          <li key={e.id} className={`tarjeta tarjeta--estacion${resaltada === e.id ? ' resaltada' : ''}`}>
            <div className="tarjeta__cabecera">
              <h3>{e.nombre}</h3>
              <span className={`chip chip--${NIVEL[e.semaforo]}`}>
                <span aria-hidden="true">{ICONO[e.semaforo]}</span> {e.semaforo}
              </span>
            </div>
            <p className="tarjeta__cifras">{e.bicisDisponibles} bicis · {e.patinetesDisponibles} patinetes</p>
            <Barra valor={e.capacidad - e.docksLibres} max={e.capacidad} nivel={NIVEL[e.semaforo]} etiqueta="Ocupación de docks" />
            <p className="tarjeta__docks">Docks libres {e.docksLibres}</p>
            <button type="button" className="boton boton--secundario tarjeta__ver" onClick={() => onVer(e.id)}>Ver vehículos <span aria-hidden="true">→</span></button>
          </li>
        ))}
      </ul>
    </section>
  );
}
