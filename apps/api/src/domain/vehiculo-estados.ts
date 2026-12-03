export const ESTADOS_VEHICULO = ['DISPONIBLE', 'RESERVADO', 'EN_USO', 'AVERIADO'] as const;
export type EstadoVehiculo = (typeof ESTADOS_VEHICULO)[number];

/** Estados en los que un vehículo está físicamente en una estación (ocupa dock). No incluye EN_USO. */
export const ESTADOS_PRESENTES = ['DISPONIBLE', 'RESERVADO', 'AVERIADO'] as const satisfies readonly EstadoVehiculo[];
