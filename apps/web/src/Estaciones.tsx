import type { Estacion } from './api';

const TEXTO = { NORMAL: 'NORMAL', LLENA: 'LLENA', VACIA: 'VACIA' } as const;

export function Estaciones({ estaciones, error }: { estaciones: Estacion[]; error: string }) {
  return (
    <section aria-label="Estaciones">
      <h2>Estaciones</h2>
      {error && <p role="alert" className="error">{error}</p>}
      <ul className="tarjetas">
        {estaciones.map((e) => (
          <li key={e.id}>
            <h3>{e.nombre}</h3>
            <p>{e.bicisDisponibles} bicis · {e.patinetesDisponibles} patinetes</p>
            <p>Docks libres {e.docksLibres}</p>
            <span className={`semaforo ${e.semaforo.toLowerCase()}`}>{TEXTO[e.semaforo]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
