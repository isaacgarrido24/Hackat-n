export const ESTADOS_VEHICULO = ['DISPONIBLE', 'RESERVADO', 'EN_USO', 'AVERIADO'] as const;
export type EstadoVehiculo = (typeof ESTADOS_VEHICULO)[number];
