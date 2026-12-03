import { useEffect, useState } from 'react';
import { devolver, type Estacion, type Prestamo, type RespuestaAccion } from './api';
import { mensajeDeError } from './mensajes';

/** Minutos transcurridos desde `inicio`, redondeando hacia arriba como la API (E2). */
export function minutosDesde(inicioIso: string, ahora: Date): number {
  return Math.max(0, Math.ceil((ahora.getTime() - new Date(inicioIso).getTime()) / 60000));
}

interface Props { prestamo: Prestamo; usuario: string; estaciones: Estacion[]; onDevuelto: (r: RespuestaAccion) => void }

/** US-26: préstamo en curso con el selector «Devolver en». */
export function PrestamoEnCurso({ prestamo, usuario, estaciones, onDevuelto }: Props) {
  const [destino, setDestino] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [ahora, setAhora] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setAhora(new Date()), 15000); return () => clearInterval(t); }, []);

  const nombre = (id?: string | null) => estaciones.find((e) => e.id === id)?.nombre ?? id ?? '';
  const finalizado = prestamo.estado === 'FINALIZADO';

  async function enviar() {
    setError(''); setOcupado(true);
    try {
      onDevuelto(await devolver(usuario, prestamo.codigo, destino));
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section aria-label="Préstamo en curso">
      <h2>{finalizado ? 'Préstamo finalizado' : 'Préstamo en curso'}</h2>
      <p>Código: <b>{prestamo.codigo}</b> · Vehículo: <b>{prestamo.vehiculoId}</b> · Origen: <b>{nombre(prestamo.estacionOrigenId)}</b></p>
      {finalizado
        ? <p role="status" className="ok">Devuelto en {nombre(prestamo.estacionDestinoId)} tras {prestamo.minutos} min.</p>
        : (
          <>
            {prestamo.inicio && <p>Tiempo transcurrido: <b>{minutosDesde(prestamo.inicio, ahora)} min</b></p>}
            <div className="acciones">
              <label>Devolver en{' '}
                <select value={destino} onChange={(e) => setDestino(e.target.value)}>
                  <option value="">Elige estación…</option>
                  {estaciones.map((e) => <option key={e.id} value={e.id}>{e.nombre} ({e.docksLibres} docks libres)</option>)}
                </select>
              </label>
              <button type="button" disabled={!destino || ocupado} onClick={() => void enviar()}>Devolver</button>
            </div>
          </>
        )}
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}
