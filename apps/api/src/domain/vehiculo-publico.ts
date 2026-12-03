import { BATERIA_MINIMA } from './bateria.js';

export interface VehiculoDb {
  id: string;
  tipo: string;
  estacion_id: string | null;
  estado: string;
  bateria: number | null;
}

export interface VehiculoPublico {
  id: string;
  tipo: string;
  estacionId: string | null;
  estado: string;
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
}

/** Forma pública del vehículo (E1 R6, D7, D8, D12). Compartida por la búsqueda y la ficha de estación. */
export function aVehiculoPublico(v: VehiculoDb): VehiculoPublico {
  const bateriaBaja = v.tipo === 'PATINETE' && v.bateria !== null && v.bateria < BATERIA_MINIMA;
  return {
    id: v.id,
    tipo: v.tipo,
    estacionId: v.estacion_id,
    estado: v.estado,
    bateria: v.bateria,
    reservable: v.estado === 'DISPONIBLE' && !bateriaBaja,
    bateriaBaja,
  };
}
