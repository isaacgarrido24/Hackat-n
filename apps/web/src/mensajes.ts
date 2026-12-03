const MENSAJES: Record<string, string> = {
  FUERA_DE_SERVICIO: 'El servicio está fuera de horario. Inténtalo dentro del horario de servicio.',
  VEHICULO_NO_DISPONIBLE: 'El vehículo no está disponible.',
  USUARIO_BLOQUEADO: 'Tu usuario está bloqueado y no puede realizar esta acción.',
  PRESTAMO_ACTIVO: 'Ya tienes un préstamo activo.',
  BATERIA_INSUFICIENTE: 'La batería es insuficiente para usar este vehículo.',
  RESERVA_CADUCADA: 'La reserva ha caducado.',
  VALIDACION: 'Los datos enviados no son válidos.',
  NO_ENCONTRADO: 'No se ha encontrado el recurso solicitado.',
  NO_ES_TITULAR: 'Solo quien cogió el vehículo puede devolverlo.',
  ESTACION_NO_OPERATIVA: 'Esa estación no está operativa. Elige otra.',
  ESTACION_LLENA: 'La estación está llena: no quedan docks libres. Elige otra.',
  PRESTAMO_YA_FINALIZADO: 'Este préstamo ya estaba finalizado.',
};

export function mensajeDeError(e: unknown): string {
  const code = (e as { code?: string })?.code;
  const message = (e as { message?: string })?.message;
  return (code && MENSAJES[code]) || message || 'Ha ocurrido un error inesperado.';
}
