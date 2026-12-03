import { useCallback, useEffect, useState } from 'react';
import { listarEstaciones, listarVehiculos, type Estacion, type Filtros, type Vehiculo } from './api';
import { mensajeDeError } from './mensajes';
import { Estaciones } from './Estaciones';
import { Vehiculos } from './Vehiculos';
import { FichaVehiculo } from './FichaVehiculo';
import './styles.css';

const USUARIOS = [
  { id: 'u1', nombre: 'Laia Ferrer' },
  { id: 'u2', nombre: 'Marc Soler' },
  { id: 'u3', nombre: 'Nerea Climent' },
  { id: 'u4', nombre: 'Pau Gisbert' },
  { id: 'u5', nombre: 'Joan Martí' },
];

export default function App() {
  const [usuario, setUsuario] = useState('u1');
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [errEst, setErrEst] = useState('');
  const [filtros, setFiltros] = useState<Filtros>({ tipo: '', estacionId: '', bateriaMin: '', soloDisponibles: false });
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [errVeh, setErrVeh] = useState('');
  const [elegido, setElegido] = useState<Vehiculo | null>(null);

  const cargarEstaciones = useCallback(() => {
    listarEstaciones(usuario).then((r) => { setEstaciones(r); setErrEst(''); }).catch((e) => setErrEst(mensajeDeError(e)));
  }, [usuario]);
  const cargarVehiculos = useCallback(() => {
    listarVehiculos(usuario, filtros).then((r) => { setVehiculos(r); setErrVeh(''); }).catch((e) => { setVehiculos([]); setErrVeh(mensajeDeError(e)); });
  }, [usuario, filtros]);

  useEffect(cargarEstaciones, [cargarEstaciones]);
  useEffect(cargarVehiculos, [cargarVehiculos]);

  function cambio(v: Vehiculo) {
    setElegido(v);
    cargarEstaciones();
    cargarVehiculos();
  }

  return (
    <>
      <header>
        <h1>BiciCampus</h1>
        <label>Usuario
          <select value={usuario} onChange={(e) => setUsuario(e.target.value)}>
            {USUARIOS.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
          </select>
        </label>
      </header>
      <main>
        <Estaciones estaciones={estaciones} error={errEst} />
        <Vehiculos estaciones={estaciones} filtros={filtros} onFiltros={setFiltros}
          vehiculos={vehiculos} error={errVeh} onElegir={setElegido} />
        {elegido && <FichaVehiculo key={elegido.id} vehiculo={elegido} usuario={usuario} onCambio={cambio} />}
      </main>
    </>
  );
}
