/** Traduce los códigos de error del contrato de la API a avisos en castellano para el usuario. */
const MENSAJES: Record<string, string> = {
  FUERA_DE_SERVICIO: 'Fuera de horario: solo se puede reservar y desbloquear de 07:00 a 22:00.',
  VEHICULO_NO_DISPONIBLE: 'Este vehículo no está disponible ahora mismo. Prueba con otro.',
  USUARIO_BLOQUEADO: 'Tu cuenta está bloqueada temporalmente por excesos de uso.',
  PRESTAMO_ACTIVO: 'Ya tienes una reserva o un préstamo en curso. Termínalo antes de coger otro vehículo.',
  BATERIA_INSUFICIENTE: 'Batería insuficiente: el patinete necesita al menos un 20 %.',
  RESERVA_CADUCADA: 'Tu reserva ha caducado (dura 10 minutos). Vuelve a reservar si sigue disponible.',
  NO_ES_TITULAR: 'Solo quien cogió el vehículo puede devolverlo.',
  ESTACION_NO_OPERATIVA: 'Esa estación no está operativa. Elige otra.',
  ESTACION_LLENA: 'Esa estación está llena, no quedan docks libres. Elige otra.',
  PRESTAMO_YA_FINALIZADO: 'Este préstamo ya estaba finalizado.',
  NO_ENCONTRADO: 'No hemos encontrado lo que buscas.',
  VALIDACION: 'Revisa los datos introducidos.',
};

export function mensajeError(code: string, message?: string): string {
  return MENSAJES[code] ?? message ?? 'Ha ocurrido un error inesperado.';
}
