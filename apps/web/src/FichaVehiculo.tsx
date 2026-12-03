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

interface Props { vehiculo: Vehiculo; usuario: string; onCambio: (v: Vehiculo, r?: RespuestaAccion) => void }

export function FichaVehiculo({ vehiculo, usuario, onCambio }: Props) {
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
    <section aria-label="Ficha del vehículo">
      <h2>{vehiculo.id}</h2>
      <p>Tipo: {vehiculo.tipo}</p>
      <p>Estado: {vehiculo.estado}</p>
      <p>{vehiculo.bateria === null ? 'Sin batería' : `Batería: ${vehiculo.bateria}%`}</p>
      <div className="acciones">
        <button type="button" disabled={ocupado} onClick={() => accion(reservar)}>Reservar 10 min</button>
        <button type="button" disabled={ocupado} onClick={() => accion(desbloquear)}>Desbloquear</button>
      </div>
      {ok && <p role="status" className="ok">{ok}</p>}
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}
