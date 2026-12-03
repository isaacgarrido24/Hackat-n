import { useState } from 'react';
import { desbloquear, reservar, type RespuestaAccion, type Vehiculo } from './api';
import { mensajeDeError } from './mensajes';

function horaMadrid(iso: string) {
  return new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));
}

function textoExito(r: RespuestaAccion) {
  if (r.reserva) return `Reserva realizada: tienes hasta las ${horaMadrid(r.reserva.expiraEn)}.`;
  if (r.prestamo) return `Vehículo desbloqueado. Préstamo ${r.prestamo.codigo}. ¡Buen viaje!`;
  return 'Operación realizada.';
}

interface Props { vehiculo: Vehiculo; usuario: string; onCambio: (v: Vehiculo, r?: RespuestaAccion) => void; onCerrar: () => void }

export function FichaVehiculo({ vehiculo, usuario, onCambio, onCerrar }: Props) {
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function accion(fn: typeof reservar) {
    setError(''); setOk(''); setOcupado(true);
    try {
      const r = await fn(usuario, vehiculo.id);
      setOk(textoExito(r));
      onCambio({ ...vehiculo, ...r.vehiculo }, r);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section aria-label="Ficha del vehículo" className="ficha">
      <div className="ficha__cabecera">
        <h2>{vehiculo.id}</h2>
        <button type="button" className="ficha__cerrar" onClick={onCerrar}>
          <span aria-hidden="true">✕ </span>Cerrar
        </button>
      </div>
      <dl className="ficha__datos">
        <div><dt>Tipo</dt><dd>{vehiculo.tipo}</dd></div>
        <div><dt>Estado</dt><dd>{vehiculo.estado}</dd></div>
        <div><dt>Carga</dt><dd>{vehiculo.bateria === null ? 'Sin batería' : `Batería: ${vehiculo.bateria}%`}</dd></div>
      </dl>
      <div className="acciones">
        <button type="button" className="boton boton--primario" disabled={ocupado} onClick={() => accion(desbloquear)}>Desbloquear</button>
        <button type="button" className="boton boton--secundario" disabled={ocupado} onClick={() => accion(reservar)}>Reservar 10 min</button>
      </div>
      {ok && <p role="status" className="mensaje mensaje--ok">{ok}</p>}
      {error && <p role="alert" className="mensaje mensaje--error">{error}</p>}
    </section>
  );
}
