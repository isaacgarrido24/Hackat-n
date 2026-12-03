import { useState } from 'react';
import { desbloquear, reservar, type Vehiculo } from './api';
import { mensajeDeError } from './mensajes';

interface Props { vehiculo: Vehiculo; usuario: string; onCambio: (v: Vehiculo) => void }

export function FichaVehiculo({ vehiculo, usuario, onCambio }: Props) {
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function accion(fn: typeof reservar, exito: string) {
    setError(''); setOk(''); setOcupado(true);
    try {
      const r = await fn(usuario, vehiculo.id);
      setOk(exito);
      onCambio({ ...vehiculo, ...r.vehiculo });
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
        <button type="button" disabled={ocupado} onClick={() => accion(reservar, 'Reserva realizada: tienes 10 minutos.')}>Reservar 10 min</button>
        <button type="button" disabled={ocupado} onClick={() => accion(desbloquear, 'Vehículo desbloqueado. ¡Buen viaje!')}>Desbloquear</button>
      </div>
      {ok && <p role="status" className="ok">{ok}</p>}
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}
