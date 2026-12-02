ESTADO: APROBADO

# Historias de la épica E2 · Préstamo y devolución (motor de reglas)

Fuente: `docs/epicas/E2.md` (contexto en `docs/epicas/E0.md`). Numeración US-11 a US-26.

Convenciones aplicadas (de `.claude/memory/decisiones.md` y de las respuestas a las preguntas abiertas, ver `## Preguntas abiertas`):
- Rutas bajo `/api`; usuario de demo en la cabecera `X-Usuario-Id`.
- Errores de negocio `{ code, message }`: 409 por defecto. `ESTACION_NO_OPERATIVA` también es 409 (PA-4). Recurso inexistente (vehículo o préstamo): 404 (PA-5).
- Reloj por defecto en tests: martes 2026-12-01 09:10 Europe/Madrid. Estado semilla de E1.
- Mantenimiento: `POST /api/mantenimiento/ejecutar`, sin cron y sin restricción de rol (PA-9).
- Horario de servicio: intervalo [07:00, 22:00) (PA-3).
- Una reserva está vigente solo si ahora < `expiraEn` (PA-7).
- Validación en orden de tabla. Reservar/desbloquear: R1, R2, R3, R4, R5, R6 (R6 en último lugar, PA-1). Devolver: R7, R8, R9.
- Reservar, desbloquear y devolver devuelven el recurso actualizado (PA-8): el vehículo con su nuevo estado; desbloquear y devolver incluyen además el préstamo (código `BC-xxxx`, inicio, fin, minutos, excedido).

---

## [US-11] Reservar un vehículo durante 10 minutos
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero reservar un vehículo disponible durante 10 minutos para tenerlo asegurado mientras llego a la estación.

**Criterios de aceptación**

    Escenario: CA1 Reserva de un patinete disponible   # Cubre R2 y R6 de E2
      Dado que son las 09:10 y u1 no tiene reserva ni préstamo en curso
      Y P-002 está DISPONIBLE con batería 96 %
      Cuando u1 hace POST /api/vehiculos/P-002/reservar
      Entonces la respuesta es 201 con el vehículo P-002 en estado RESERVADO
      Y existe una Reserva ACTIVA de u1 sobre P-002 con creadaEn 09:10 y expiraEn 09:20

    Escenario: CA2 Reservar un vehículo ya reservado por otro   # Cubre R2 de E2
      Dado que P-002 está RESERVADO por u1
      Cuando u2 hace POST /api/vehiculos/P-002/reservar
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

    Escenario: CA3 Reservar un vehículo inexistente   # Cubre R2 de E2 (PA-5)
      Dado que no existe el vehículo B-999
      Cuando u1 hace POST /api/vehiculos/B-999/reservar
      Entonces la respuesta es 404 con `{ code, message }`

**Prioridad:** alta · **Estimación:** S
**Dependencias:** E1 (flota y estaciones semilla). Las validaciones de US-13 a US-17 se aplican a este endpoint.

---

## [US-12] Desbloquear un vehículo e iniciar el préstamo
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero desbloquear un vehículo, con o sin reserva previa, para empezar mi viaje en segundos.

**Criterios de aceptación**

    Escenario: CA1 Desbloqueo directo desde DISPONIBLE (caso Feliz)   # Cubre R2 de E2
      Dado que son las 09:10 y u1 no tiene préstamo ni reserva en curso
      Y B-001 está DISPONIBLE en una estación
      Cuando u1 hace POST /api/vehiculos/B-001/desbloquear
      Entonces la respuesta es 201 con el vehículo B-001 en estado EN_USO
      Y la respuesta incluye el préstamo con código `BC-XXXX` (BC- + 4 alfanuméricos en mayúsculas), inicio 09:10, fin null, minutos null y excedido false
      Y el Prestamo queda EN_CURSO con estacionOrigenId igual a la estación de B-001 y estacionDestinoId null

    Escenario: CA2 Desbloqueo de mi propia reserva   # Cubre R2 de E2
      Dado que P-002 está RESERVADO por u1 con una Reserva ACTIVA que expira a las 09:20
      Y son las 09:15
      Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 201 con P-002 en estado EN_USO y el préstamo con código `BC-XXXX`
      Y la Reserva pasa a CONSUMIDA

    Escenario: CA3 Desbloqueo de una reserva ajena (caso Ajeno)   # Cubre R2 de E2
      Dado que P-003 está RESERVADO por u1
      Cuando u2 hace POST /api/vehiculos/P-003/desbloquear
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

    Escenario: CA4 El código de préstamo es único   # Cubre diccionario de datos (Prestamo.codigo) de E2
      Dado que existe un Prestamo con código `BC-7K3Q`
      Cuando se crea otro préstamo
      Entonces su código es distinto de `BC-7K3Q` y cumple el formato `BC-` + 4 caracteres alfanuméricos en mayúsculas

    Escenario: CA5 Desbloquear un vehículo inexistente   # Cubre R2 de E2 (PA-5)
      Dado que no existe el vehículo B-999
      Cuando u1 hace POST /api/vehiculos/B-999/desbloquear
      Entonces la respuesta es 404 con `{ code, message }`

**Prioridad:** alta · **Estimación:** M
**Dependencias:** E1; US-11 para CA2. Las validaciones de US-13 a US-18 se aplican a este endpoint.

---

## [US-13] Restringir reserva y desbloqueo al horario de servicio
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que se me avise de que el servicio solo funciona de 07:00 a 22:00 para saber por qué no puedo coger un vehículo fuera de horario.

**Criterios de aceptación**

    Escenario: CA1 Desbloqueo de noche (caso Noche)   # Cubre R1 de E2
      Dado que son las 22:05 y B-003 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
      Entonces la respuesta es 409 con code `FUERA_DE_SERVICIO`

    Escenario: CA2 Reserva de madrugada   # Cubre R1 de E2
      Dado que son las 06:59 y B-003 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-003/reservar
      Entonces la respuesta es 409 con code `FUERA_DE_SERVICIO`

    Escenario: CA3 Límite de apertura   # Cubre R1 de E2
      Dado que son las 07:00 y B-003 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-003/reservar
      Entonces la respuesta es 201

    Escenario: CA4 Último minuto de servicio   # Cubre R1 de E2
      Dado que son las 21:59 y B-003 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
      Entonces la respuesta es 201

    Escenario: CA5 El horario se evalúa en Europe/Madrid   # Cubre R1 de E2
      Dado que el reloj inyectado marca 2026-12-01 21:30 Europe/Madrid
      Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
      Entonces la respuesta es 201

    Escenario: CA6 A las 22:00:00 exactas ya está fuera de servicio   # Cubre R1 de E2 (PA-3)
      Dado que son las 22:00:00 y B-003 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
      Entonces la respuesta es 409 con code `FUERA_DE_SERVICIO`

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-11, US-12. Intervalo de servicio [07:00, 22:00) (PA-3).

---

## [US-14] Rechazar vehículos no disponibles
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que el sistema me diga si un vehículo no está disponible para no intentar coger uno averiado o de otra persona.

**Criterios de aceptación**

    Escenario: CA1 Vehículo averiado (caso Averiada)   # Cubre R2 de E2
      Dado que B-060 está AVERIADO
      Cuando u2 hace POST /api/vehiculos/B-060/desbloquear
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

    Escenario: CA2 Vehículo en uso   # Cubre R2 de E2
      Dado que B-001 está EN_USO por u1
      Cuando u2 hace POST /api/vehiculos/B-001/reservar
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

    Escenario: CA3 Desbloquear una reserva propia es válido   # Cubre R2 de E2
      Dado que P-002 está RESERVADO por u1 y la reserva sigue ACTIVA
      Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 201

    Escenario: CA4 Reservar un vehículo reservado por uno mismo   # Cubre R2 de E2
      Dado que P-002 está RESERVADO por u1
      Cuando u1 hace POST /api/vehiculos/P-002/reservar
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-11, US-12; E4 (la gestión de AVERIADO la hace E4, aquí solo se rechaza).

---

## [US-15] Impedir reservar y desbloquear a usuarios bloqueados (interfaz)
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que, si estoy bloqueado por excesos de uso, el sistema me impida coger vehículos con un mensaje claro para entender la sanción.

**Alcance:** E2 solo define la interfaz «usuario bloqueado» (un puerto que responde si un usuario está bloqueado en la fecha actual). Por defecto no bloquea a nadie. La regla de bloqueo real es E3 R5 y la implementa E3.

**Criterios de aceptación**

    Escenario: CA1 Reservar estando bloqueado   # Cubre R3 de E2
      Dado que la interfaz de usuario bloqueado (doble de prueba) declara bloqueado a u3
      Y B-004 está DISPONIBLE
      Cuando u3 hace POST /api/vehiculos/B-004/reservar
      Entonces la respuesta es 409 con code `USUARIO_BLOQUEADO`

    Escenario: CA2 Desbloquear estando bloqueado   # Cubre R3 de E2
      Dado que la interfaz de usuario bloqueado declara bloqueado a u3
      Y B-004 está DISPONIBLE
      Cuando u3 hace POST /api/vehiculos/B-004/desbloquear
      Entonces la respuesta es 409 con code `USUARIO_BLOQUEADO`

    Escenario: CA3 Implementación por defecto no bloquea   # Cubre R3 de E2
      Dado que no hay implementación de E3 y se usa la de por defecto
      Cuando u1 hace POST /api/vehiculos/B-004/reservar
      Entonces la respuesta es 201

**Prioridad:** media · **Estimación:** S
**Dependencias:** E3 R5 (el bloqueo real); US-11, US-12. Interfaz de E2, relleno por E3.

---

## [US-16] Limitar a una reserva o préstamo en curso por usuario
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que no se me permita tener dos vehículos a la vez para que haya vehículos para toda la comunidad.

**Criterios de aceptación**

    Escenario: CA1 Reservar con un préstamo en curso (caso Doble)   # Cubre R4 de E2
      Dado que u1 tiene B-001 en préstamo EN_CURSO y B-002 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-002/reservar
      Entonces la respuesta es 409 con code `PRESTAMO_ACTIVO`

    Escenario: CA2 Desbloquear con una reserva activa de otro vehículo   # Cubre R4 de E2
      Dado que u1 tiene una reserva ACTIVA sobre P-002 y B-002 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-002/desbloquear
      Entonces la respuesta es 409 con code `PRESTAMO_ACTIVO`

    Escenario: CA3 Tras devolver se puede volver a coger   # Cubre R4 de E2
      Dado que u1 devolvió B-001 y su préstamo está FINALIZADO
      Cuando u1 hace POST /api/vehiculos/B-002/desbloquear
      Entonces la respuesta es 201

    Escenario: CA4 Otro usuario no se ve afectado   # Cubre R4 de E2
      Dado que u1 tiene B-001 en préstamo EN_CURSO
      Cuando u2 hace POST /api/vehiculos/B-002/desbloquear
      Entonces la respuesta es 201

    Escenario: CA5 La reserva propia sobre el mismo vehículo no cuenta como préstamo en curso   # Cubre R4 de E2 (PA-6)
      Dado que u1 tiene una reserva ACTIVA sobre P-002 y son las 09:15
      Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 201 y no `PRESTAMO_ACTIVO`

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-11, US-12; E4 R7 (puede finalizar préstamos, afecta a lo que cuenta como «en curso»; revisar al planificar E4).

---

## [US-17] Exigir batería mínima del 20 % en patinetes
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que no se me deje coger un patinete casi sin batería para no quedarme tirado.

**Criterios de aceptación**

    Escenario: CA1 Batería 19 % (caso Batería)   # Cubre R5 de E2
      Dado que P-018 está DISPONIBLE con batería 19 %
      Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
      Entonces la respuesta es 409 con code `BATERIA_INSUFICIENTE`

    Escenario: CA2 Batería 20 % exacta (caso Límite)   # Cubre R5 de E2
      Dado que P-017 está DISPONIBLE con batería 20 %
      Cuando u1 hace POST /api/vehiculos/P-017/desbloquear
      Entonces la respuesta es 201

    Escenario: CA3 Reservar con batería 19 %   # Cubre R5 de E2
      Dado que P-018 está DISPONIBLE con batería 19 %
      Cuando u1 hace POST /api/vehiculos/P-018/reservar
      Entonces la respuesta es 409 con code `BATERIA_INSUFICIENTE`

    Escenario: CA4 Una bici no tiene límite de batería   # Cubre R5 de E2
      Dado que B-003 es una BICI con batería nula y está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
      Entonces la respuesta es 201

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-11, US-12; datos de batería de E1.

---

## [US-18] Caducar reservas a los 10 minutos y rechazar su desbloqueo
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que mi reserva caduque a los 10 minutos y se me informe si intento usarla tarde para saber que debo reservar de nuevo.

**Decisión firme (PA-1, PA-7):** desbloquear con una reserva propia caducada devuelve 409 `RESERVA_CADUCADA` aunque el vehículo ya esté DISPONIBLE. Esta validación (R6) se aplica en último lugar, tras R5, como en la tabla de la épica. La reserva está vigente solo si ahora < `expiraEn`; a las 09:20:00 exactas ya no lo está.

**Criterios de aceptación**

    Escenario: CA1 El mantenimiento caduca la reserva (caso Caduca)   # Cubre R6 de E2
      Dado que u1 reservó P-002 a las 09:10 (expiraEn 09:20)
      Cuando a las 09:21 se hace POST /api/mantenimiento/ejecutar
      Entonces la Reserva pasa a CADUCADA
      Y P-002 vuelve a DISPONIBLE

    Escenario: CA2 Una reserva vigente no se caduca   # Cubre R6 de E2
      Dado que u1 reservó P-002 a las 09:10 (expiraEn 09:20)
      Cuando a las 09:15 se hace POST /api/mantenimiento/ejecutar
      Entonces la Reserva sigue ACTIVA y P-002 sigue RESERVADO

    Escenario: CA3 Desbloquear una reserva caducada con el vehículo ya DISPONIBLE (caso Caduca)   # Cubre R6 de E2 (PA-1)
      Dado que la reserva de u1 sobre P-002 está CADUCADA tras el mantenimiento de las 09:21
      Y P-002 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 409 con code `RESERVA_CADUCADA`

    Escenario: CA4 Desbloquear pasado el minuto 10 sin haber ejecutado el mantenimiento   # Cubre R6 de E2
      Dado que u1 reservó P-002 a las 09:10 y nadie ha ejecutado el mantenimiento
      Y son las 09:21
      Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 409 con code `RESERVA_CADUCADA`

    Escenario: CA5 Un segundo antes de expirar la reserva sigue vigente   # Cubre R6 de E2 (PA-7)
      Dado que u1 reservó P-002 a las 09:10:00 (expiraEn 09:20:00)
      Cuando a las 09:19:59 u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 201

    Escenario: CA6 A las 09:20:00 exactas la reserva ya no está vigente   # Cubre R6 de E2 (PA-7)
      Dado que u1 reservó P-002 a las 09:10:00 (expiraEn 09:20:00)
      Cuando a las 09:20:00 u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 409 con code `RESERVA_CADUCADA`

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-11, US-12, US-24 (mismo endpoint de mantenimiento).

---

## [US-19] Devolver el error de la primera regla incumplida al reservar y desbloquear
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero recibir un único error claro, el de la primera regla incumplida, para saber qué corregir primero.

**Criterios de aceptación**

    Escenario: CA1 Fuera de horario y vehículo averiado a la vez   # Cubre orden R1 antes que R2 de E2
      Dado que son las 22:05 y B-060 está AVERIADO
      Cuando u2 hace POST /api/vehiculos/B-060/desbloquear
      Entonces la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `VEHICULO_NO_DISPONIBLE`

    Escenario: CA2 Vehículo no disponible y préstamo activo a la vez   # Cubre orden R2 antes que R4 de E2
      Dado que u1 tiene B-001 en préstamo EN_CURSO y B-060 está AVERIADO
      Cuando u1 hace POST /api/vehiculos/B-060/reservar
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `PRESTAMO_ACTIVO`

    Escenario: CA3 Préstamo activo y batería baja a la vez   # Cubre orden R4 antes que R5 de E2
      Dado que u1 tiene B-001 en préstamo EN_CURSO y P-018 está DISPONIBLE con batería 19 %
      Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
      Entonces la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `BATERIA_INSUFICIENTE`

    Escenario: CA4 Usuario bloqueado y batería baja a la vez   # Cubre orden R3 antes que R5 de E2
      Dado que la interfaz de usuario bloqueado declara bloqueado a u3 y P-018 tiene batería 19 %
      Cuando u3 hace POST /api/vehiculos/P-018/desbloquear
      Entonces la respuesta es 409 con code `USUARIO_BLOQUEADO` y no `BATERIA_INSUFICIENTE`

    Escenario: CA5 Préstamo activo y reserva caducada a la vez   # Cubre orden R4 antes que R6 de E2 (PA-1)
      Dado que la reserva de u1 sobre P-002 está CADUCADA y P-002 está DISPONIBLE
      Y u1 tiene después B-001 en préstamo EN_CURSO
      Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `RESERVA_CADUCADA`

    Escenario: CA6 Fuera de horario y reserva caducada a la vez   # Cubre orden R1 antes que R6 de E2 (PA-1)
      Dado que la reserva de u1 sobre P-002 está CADUCADA y son las 22:05
      Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
      Entonces la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `RESERVA_CADUCADA`

**Nota:** el orden R5 antes que R6 no se puede provocar con dos fallos reales, porque un vehículo con batería < 20 % no se puede reservar (R5) y su batería no baja mientras está DISPONIBLE o RESERVADO. Queda fijado por la posición de R6 en último lugar.

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-13 a US-18; US-15 (interfaz de bloqueo). Orden: R1, R2, R3, R4, R5, R6.

---

## [US-20] Devolver un vehículo en una estación y finalizar el préstamo
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero devolver el vehículo en una estación con un dock libre para terminar mi viaje.

**Criterios de aceptación**

    Escenario: CA1 Devolución correcta (caso Devolver)   # Cubre R10 de E2
      Dado que u1 desbloqueó B-001 a las 09:10 y tiene el préstamo EN_CURSO
      Y ST-05 está activa con al menos un dock libre
      Cuando a las 09:50 u1 hace POST /api/prestamos/:id/devolver con `{ estacionId: "ST-05" }`
      Entonces la respuesta es 200 con el vehículo B-001 en estado DISPONIBLE en ST-05
      Y la respuesta incluye el préstamo con código `BC-xxxx`, inicio 09:10, fin 09:50, `minutos` = 40 y excedido false
      Y el Prestamo pasa a FINALIZADO con estacionDestinoId ST-05

    Escenario: CA2 Los minutos se redondean hacia arriba   # Cubre R10 de E2
      Dado que u1 desbloqueó B-001 a las 09:10:00
      Cuando a las 09:50:30 u1 devuelve en ST-05
      Entonces `minutos` = 41

    Escenario: CA3 Se puede devolver después de las 22:00   # Cubre R10 de E2
      Dado que u1 tiene un préstamo EN_CURSO de B-001
      Y son las 22:30
      Cuando u1 devuelve en ST-05 (activa, con dock libre)
      Entonces la respuesta es 200 y el Prestamo queda FINALIZADO

    Escenario: CA4 El préstamo ya finalizado no se devuelve de nuevo   # Cubre R10 de E2 (PA-5)
      Dado que el préstamo de u1 sobre B-001 está FINALIZADO
      Cuando u1 vuelve a hacer POST /api/prestamos/:id/devolver
      Entonces la respuesta es 409 con code `PRESTAMO_YA_FINALIZADO` (propuesta nueva, fuera del contrato de la épica)
      Y el vehículo no cambia

    Escenario: CA5 Devolver un préstamo inexistente   # Cubre R10 de E2 (PA-5)
      Dado que no existe el préstamo con id `no-existe`
      Cuando u1 hace POST /api/prestamos/no-existe/devolver con `{ estacionId: "ST-05" }`
      Entonces la respuesta es 404 con `{ code, message }`

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-12; E1 R2 (cálculo de docks libres); E3 (calcula el importe con los `minutos`). El code `PRESTAMO_YA_FINALIZADO` es una propuesta nueva que debe confirmar una persona al aprobar las historias.

---

## [US-21] Validar titular, estación operativa y dock libre al devolver
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que la devolución se rechace con un motivo claro si no soy el titular, la estación no opera o no tiene huecos.

**Criterios de aceptación**

    Escenario: CA1 Devuelve quien no es titular (caso Otro titular)   # Cubre R7 de E2
      Dado que u1 tiene un préstamo EN_CURSO de B-001
      Cuando u2 hace POST /api/prestamos/:id/devolver con `{ estacionId: "ST-05" }`
      Entonces la respuesta es 409 con code `NO_ES_TITULAR`

    Escenario: CA2 Estación en obras (caso En obras)   # Cubre R8 de E2 (PA-4)
      Dado que ST-09 está inactiva
      Cuando u1 devuelve su préstamo con `{ estacionId: "ST-09" }`
      Entonces la respuesta es 409 con code `ESTACION_NO_OPERATIVA`

    Escenario: CA3 Estación inexistente   # Cubre R8 de E2 (PA-4)
      Dado que no existe la estación ST-99
      Cuando u1 devuelve su préstamo con `{ estacionId: "ST-99" }`
      Entonces la respuesta es 409 con code `ESTACION_NO_OPERATIVA`

    Escenario: CA4 Estación llena (caso Estación llena)   # Cubre R9 de E2
      Dado que ST-07 tiene 12 vehículos y capacidad 12 (0 docks libres)
      Cuando u1 devuelve su préstamo con `{ estacionId: "ST-07" }`
      Entonces la respuesta es 409 con code `ESTACION_LLENA`

    Escenario: CA5 Estación con un único dock libre   # Cubre R9 de E2
      Dado que ST-07 tiene 11 vehículos y capacidad 12 (1 dock libre)
      Cuando u1 devuelve su préstamo con `{ estacionId: "ST-07" }`
      Entonces la respuesta es 200

    Escenario: CA6 Otro titular y estación llena a la vez   # Cubre orden R7 antes que R9 de E2
      Dado que u1 es titular y ST-07 tiene 0 docks libres
      Cuando u2 devuelve el préstamo de u1 con `{ estacionId: "ST-07" }`
      Entonces la respuesta es 409 con code `NO_ES_TITULAR` y no `ESTACION_LLENA`

    Escenario: CA7 Estación inactiva y llena a la vez   # Cubre orden R8 antes que R9 de E2
      Dado que una estación está inactiva y no tiene docks libres (ver nota)
      Cuando u1 devuelve su préstamo en esa estación
      Entonces la respuesta es 409 con code `ESTACION_NO_OPERATIVA` y no `ESTACION_LLENA`

    Escenario: CA8 Otro titular y estación inactiva a la vez   # Cubre orden R7 antes que R8 de E2
      Dado que u1 es titular y ST-09 está inactiva
      Cuando u2 devuelve el préstamo de u1 con `{ estacionId: "ST-09" }`
      Entonces la respuesta es 409 con code `NO_ES_TITULAR` y no `ESTACION_NO_OPERATIVA`

**Nota sobre CA7 y datos de la semilla:** en la semilla de E1 solo ST-09 está inactiva y no está llena (capacidad 8, 0 vehículos, 8 docks libres); el resto de estaciones están activas. Por tanto, CA7 no se puede construir solo con la semilla. Necesita una preparación del test que fije una estación inactiva y sin docks libres (por ejemplo, modificar una estación en la base de datos del test). No se inventa ninguna estación nueva. Lo mismo ocurre con ST-07 en CA4 y CA6: la semilla la deja con 6 vehículos de 12, y el test debe completarla hasta 12.

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-20; E1 R2 y estación inactiva ST-09.

---

## [US-22] Descontar batería del patinete al devolver
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero que la batería del patinete refleje el uso del viaje para que el siguiente usuario vea el nivel real.

**Criterios de aceptación**

    Escenario: CA1 Batería usada (caso Batería usada)   # Cubre R11 de E2
      Dado que u1 desbloqueó P-017 (batería 20 %) a las 09:10
      Cuando a las 09:20 u1 devuelve en una estación activa con dock libre (10 min)
      Entonces la batería de P-017 es 17 % (20 − ⌊10/3⌋)

    Escenario: CA2 Mínimo de 0   # Cubre R11 de E2
      Dado que u1 desbloqueó P-017 (batería 20 %) a las 09:10
      Cuando a las 10:10 u1 devuelve (60 min, ⌊60/3⌋ = 20)
      Entonces la batería de P-017 es 0 %

    Escenario: CA3 Nunca por debajo de 0   # Cubre R11 de E2
      Dado que u1 desbloqueó P-017 (batería 20 %) a las 09:10
      Cuando a las 11:10 u1 devuelve (120 min, ⌊120/3⌋ = 40)
      Entonces la batería de P-017 es 0 % y no negativa

    Escenario: CA4 Menos de 3 minutos no gasta batería   # Cubre R11 de E2
      Dado que u1 desbloqueó P-002 (batería 96 %) a las 09:10
      Cuando a las 09:12 u1 devuelve (2 min)
      Entonces la batería de P-002 sigue en 96 %

    Escenario: CA5 La bici no cambia   # Cubre R11 de E2
      Dado que u1 desbloqueó B-001 (batería nula) a las 09:10
      Cuando a las 09:50 u1 devuelve
      Entonces la batería de B-001 sigue siendo nula

**Prioridad:** media · **Estimación:** S
**Dependencias:** US-20; US-17 (para el desbloqueo de P-017).

---

## [US-23] Marcar como excedido el préstamo que supera 4 h al devolver
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como GESTOR quiero que los préstamos de más de 4 h queden marcados como excedidos para que E3 aplique recargo y penalización.

**Criterios de aceptación**

    Escenario: CA1 Préstamo de 4 h 20 min (caso Exceso)   # Cubre R12 de E2
      Dado que u1 desbloqueó un vehículo a las 09:10 (el reloj se avanza)
      Cuando a las 13:30 u1 lo devuelve en una estación activa con dock libre
      Entonces el Prestamo queda con `excedido = true` y `minutos` = 260

    Escenario: CA2 Exactamente 4 h no es exceso   # Cubre R12 de E2
      Dado que u1 desbloqueó a las 09:10
      Cuando a las 13:10 u1 devuelve (240 min)
      Entonces `excedido = false`

    Escenario: CA3 Un segundo más de 4 h es exceso   # Cubre R12 de E2
      Dado que u1 desbloqueó a las 09:10:00
      Cuando a las 13:10:01 u1 devuelve
      Entonces `excedido = true`

    Escenario: CA4 Préstamo corto no excedido   # Cubre R12 de E2
      Dado que u1 desbloqueó B-001 a las 09:10
      Cuando a las 09:50 u1 devuelve
      Entonces `excedido = false`

    Escenario: CA5 El exceso cuenta desde inicio + 4 h   # Cubre R12 de E2 (PA-2)
      Dado que u1 desbloqueó un vehículo a las 09:10
      Cuando a las 13:30 u1 lo devuelve
      Entonces el instante desde el que el préstamo cuenta como excedido es 13:10 (inicio + 4 h)

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-20; E3 (consume `excedido` y el instante del exceso).

---

## [US-24] Marcar préstamos excedidos desde el proceso de mantenimiento
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como GESTOR quiero que el mantenimiento marque los préstamos que superan 4 h aunque el usuario no haya devuelto, para detectar abusos cuanto antes.

**Criterios de aceptación**

    Escenario: CA1 El mantenimiento marca un préstamo en curso de más de 4 h   # Cubre R12 de E2
      Dado que u1 tiene un préstamo EN_CURSO iniciado a las 09:10
      Cuando a las 13:30 se hace POST /api/mantenimiento/ejecutar
      Entonces el Prestamo sigue EN_CURSO y tiene `excedido = true`

    Escenario: CA2 El mantenimiento no marca un préstamo de menos de 4 h   # Cubre R12 de E2
      Dado que u1 tiene un préstamo EN_CURSO iniciado a las 09:10
      Cuando a las 13:00 se hace POST /api/mantenimiento/ejecutar
      Entonces `excedido = false`

    Escenario: CA3 Exactamente 4 h no se marca   # Cubre R12 de E2
      Dado que u1 tiene un préstamo EN_CURSO iniciado a las 09:10
      Cuando a las 13:10 se hace POST /api/mantenimiento/ejecutar
      Entonces `excedido = false`

    Escenario: CA4 Marcado repetible sin duplicar   # Cubre R12 de E2
      Dado que el mantenimiento ya marcó el préstamo de u1 como excedido
      Cuando se vuelve a ejecutar POST /api/mantenimiento/ejecutar
      Entonces el préstamo sigue con `excedido = true` sin efectos adicionales

    Escenario: CA5 Mantenimiento sin cron y sin restricción de rol   # Cubre R12 de E2 (PA-9)
      Dado que el reloj está inyectado
      Cuando se avanza el reloj y u1 (USUARIO) hace POST /api/mantenimiento/ejecutar
      Entonces la respuesta es de éxito y no `ROL_NO_AUTORIZADO`
      Y el resultado depende solo del reloj inyectable y no de ningún proceso externo

    Escenario: CA6 El exceso cuenta desde inicio + 4 h, no desde el marcado   # Cubre R12 de E2 (PA-2)
      Dado que u1 tiene un préstamo EN_CURSO iniciado a las 09:10
      Cuando a las 13:30 se hace POST /api/mantenimiento/ejecutar
      Entonces el instante desde el que el préstamo cuenta como excedido es 13:10 y no 13:30

**Prioridad:** media · **Estimación:** M
**Dependencias:** US-18 (mismo endpoint de mantenimiento); E3 R5 (usa `excedido` y su instante para el bloqueo).

---

## [US-25] Pantalla de vehículo: reservar y desbloquear
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero ver el estado del vehículo con los botones «Reservar 10 min» y «Desbloquear» y el motivo si falla, para actuar en segundos.

**Criterios de aceptación**

    Escenario: CA1 Botones sobre vehículo disponible   # Cubre R2 de E2
      Dado que P-004 está DISPONIBLE con batería 88 %
      Cuando u1 abre la ficha de P-004
      Entonces se muestra «DISPONIBLE» con los botones «Reservar 10 min» y «Desbloquear»

    Escenario: CA2 Mensaje de error de batería   # Cubre R5 de E2
      Dado que P-018 tiene batería 19 %
      Cuando u1 pulsa «Desbloquear»
      Entonces la pantalla muestra el aviso asociado a `BATERIA_INSUFICIENTE` en castellano

    Escenario: CA3 Mensaje de error de horario   # Cubre R1 de E2
      Dado que son las 22:05
      Cuando u1 pulsa «Reservar 10 min»
      Entonces la pantalla muestra el aviso asociado a `FUERA_DE_SERVICIO` en castellano

    Escenario: CA4 Mensaje de reserva caducada   # Cubre R6 de E2
      Dado que la reserva de u1 caducó
      Cuando u1 pulsa «Desbloquear»
      Entonces la pantalla muestra el aviso asociado a `RESERVA_CADUCADA` en castellano

**Prioridad:** media · **Estimación:** M
**Dependencias:** US-11 a US-18 (contrato del backend en `docs/trabajo/contrato-E2.md`, cuando exista). Interfaz en castellano, responsive y accesible (labels y contraste, E0).

---

## [US-26] Pantalla de préstamo en curso: devolver
Parte de la épica E2 · fichero: docs/epicas/E2.md

**Historia:** Como USUARIO quiero ver mi préstamo en curso y elegir una estación para devolver para terminar el viaje.

**Criterios de aceptación**

    Escenario: CA1 Préstamo en curso visible   # Cubre R10 de E2
      Dado que u1 tiene el préstamo BC-7K3Q de B-001 iniciado en Ágora
      Cuando u1 abre su préstamo
      Entonces ve el código, el vehículo, la estación de origen, el tiempo transcurrido y un selector «Devolver en» con las estaciones

    Escenario: CA2 Devolución desde la pantalla   # Cubre R10 de E2
      Dado que u1 selecciona ST-05 en el selector
      Cuando pulsa «Devolver»
      Entonces se muestra el préstamo como finalizado con sus minutos

    Escenario: CA3 Mensaje de estación llena   # Cubre R9 de E2
      Dado que u1 selecciona ST-07 con 0 docks libres
      Cuando pulsa «Devolver»
      Entonces la pantalla muestra el aviso asociado a `ESTACION_LLENA` en castellano

**Prioridad:** media · **Estimación:** M
**Dependencias:** US-20, US-21; E1 (lista de estaciones).

---

## Tabla de prioridad, estimación y dependencias

| Historia | Reglas | Prioridad | Estimación | Dependencias |
|---|---|---|---|---|
| US-11 Reservar | R2, R6 | alta | S | E1 |
| US-12 Desbloquear / iniciar préstamo | R2 | alta | M | E1, US-11 |
| US-13 Horario de servicio | R1 | alta | S | US-11, US-12 |
| US-14 Vehículo no disponible | R2 | alta | S | US-11, US-12, E4 (AVERIADO) |
| US-15 Usuario bloqueado (interfaz) | R3 | media | S | E3 R5 (relleno), US-11, US-12 |
| US-16 Un préstamo activo | R4 | alta | S | US-11, US-12, E4 R7 |
| US-17 Batería mínima | R5 | alta | S | US-11, US-12, E1 |
| US-18 Caducidad de reserva | R6 | alta | M | US-11, US-12, US-24 |
| US-19 Orden de validación | R1 a R6 (orden) | alta | S | US-13 a US-18 |
| US-20 Devolver y finalizar | R10 | alta | M | US-12, E1 R2, E3 (importe) |
| US-21 Validar devolución | R7, R8, R9 | alta | M | US-20, E1 |
| US-22 Batería al devolver | R11 | media | S | US-20, US-17 |
| US-23 Excedido al devolver | R12 | alta | S | US-20, E3 |
| US-24 Excedido en mantenimiento | R12 | media | M | US-18, E3 R5 |
| US-25 Pantalla reservar y desbloquear | R1, R2, R5, R6 | media | M | US-11 a US-18 |
| US-26 Pantalla devolver | R9, R10 | media | M | US-20, US-21 |

Orden de construcción sugerido: US-11, US-12, US-13, US-14, US-16, US-17, US-15, US-18, US-19, US-20, US-21, US-22, US-23, US-24, US-25, US-26.

## Trazabilidad: regla de la épica → historia → criterio

| Regla | Código de error | Historia | Criterios |
|---|---|---|---|
| R1 horario 07:00-22:00 | `FUERA_DE_SERVICIO` | US-13, US-19, US-25 | US-13 CA1-CA6; US-19 CA1, CA6; US-25 CA3 |
| R2 vehículo DISPONIBLE / RESERVADO por el mismo usuario | `VEHICULO_NO_DISPONIBLE` | US-11, US-12, US-14, US-19, US-25 | US-11 CA1-CA3; US-12 CA1-CA3, CA5; US-14 CA1-CA4; US-19 CA1-CA2; US-25 CA1 |
| R3 usuario bloqueado | `USUARIO_BLOQUEADO` | US-15, US-19 | US-15 CA1-CA3; US-19 CA4 |
| R4 una reserva o préstamo | `PRESTAMO_ACTIVO` | US-16, US-19 | US-16 CA1-CA5; US-19 CA2, CA3, CA5 |
| R5 batería ≥ 20 % | `BATERIA_INSUFICIENTE` | US-17, US-19, US-25 | US-17 CA1-CA4; US-19 CA3-CA4; US-25 CA2 |
| R6 reserva de 10 minutos | `RESERVA_CADUCADA` | US-11, US-18, US-19, US-25 | US-11 CA1; US-18 CA1-CA6; US-19 CA5-CA6; US-25 CA4 |
| R7 solo el titular | `NO_ES_TITULAR` | US-21 | US-21 CA1, CA6, CA8 |
| R8 estación existente y activa | `ESTACION_NO_OPERATIVA` | US-21 | US-21 CA2, CA3, CA7, CA8 |
| R9 dock libre | `ESTACION_LLENA` | US-21, US-26 | US-21 CA4-CA6; US-26 CA3 |
| R10 finalizar préstamo, minutos | — | US-20, US-26 | US-20 CA1-CA5; US-26 CA1-CA2 |
| R11 batería del patinete | — | US-22 | US-22 CA1-CA5 |
| R12 excedido > 4 h | — | US-23, US-24 | US-23 CA1-CA5; US-24 CA1-CA6 |

Cobertura de la tabla de ejemplos de la épica: Feliz (US-12 CA1), Reserva (US-11 CA1), Caduca (US-18 CA1 y CA3), Batería (US-17 CA1), Límite (US-17 CA2), Doble (US-16 CA1), Averiada (US-14 CA1), Ajeno (US-12 CA3), Noche (US-13 CA1), Devolver (US-20 CA1), Batería usada (US-22 CA1), Otro titular (US-21 CA1), Estación llena (US-21 CA4), En obras (US-21 CA2), Exceso (US-23 CA1).

## Preguntas abiertas

Todas las preguntas, salvo PA-10, han sido respondidas por una persona y se incorporan como decisiones firmes.

- **PA-1 (R6) · RESUELTA:** desbloquear con una reserva caducada devuelve 409 `RESERVA_CADUCADA` aunque el vehículo ya esté DISPONIBLE. R6 va en último lugar del orden (R1, R2, R3, R4, R5, R6), como en la tabla de la épica (US-18 CA3, US-19 CA5 y CA6). Las reglas R2 y R4 se evalúan antes: un vehículo DISPONIBLE pasa R2, y la reserva caducada no cuenta como «en curso» para R4. Solo afecta al usuario que tenía la reserva caducada; para otro usuario el vehículo DISPONIBLE sigue el flujo normal.
- **PA-2 (R12) · RESUELTA:** el exceso se cuenta desde inicio + 4 h, no desde el marcado (US-23 CA5, US-24 CA6).
- **PA-3 (R1) · RESUELTA:** el servicio termina a las 22:00; a las 22:00:00 exactas ya está fuera de servicio (intervalo [07:00, 22:00)) (US-13 CA6).
- **PA-4 (R8) · RESUELTA:** `ESTACION_NO_OPERATIVA` devuelve 409, tanto para estación inactiva como inexistente (US-21 CA2, CA3).
- **PA-5 · RESUELTA:** 404 si el vehículo o el préstamo no existe (US-11 CA3, US-12 CA5, US-20 CA5). 409 si el préstamo ya está FINALIZADO, con un code propio. **Propuesta nueva fuera del contrato de la épica:** `PRESTAMO_YA_FINALIZADO` (US-20 CA4); una persona debe confirmar el nombre al aprobar. El code del 404 no está fijado.
- **PA-6 (R2/R4) · RESUELTA:** la reserva propia del usuario sobre ese mismo vehículo no cuenta como «préstamo en curso» para R4 (US-12 CA2, US-16 CA5).
- **PA-7 (R6) · RESUELTA:** una reserva está vigente solo si ahora < reserva + 10 min; a las 09:20:00 exactas de una reserva hecha a las 09:10 ya no lo está (US-18 CA5, CA6).
- **PA-8 · RESUELTA:** reservar, desbloquear y devolver devuelven el recurso actualizado: el vehículo con su nuevo estado; desbloquear y devolver incluyen además el préstamo (código `BC-xxxx`, inicio, fin, minutos, excedido) (US-11 CA1, US-12 CA1, US-12 CA2, US-20 CA1).
- **PA-9 · RESUELTA:** `POST /api/mantenimiento/ejecutar` sin restricción de rol (US-24 CA5). El cuerpo de la respuesta no se ha especificado; basta con una respuesta de éxito.
- **PA-10 (E4 R7, de decisiones.md) · ABIERTA, nota para E4/E3:** viaje no cobrado y tope diario. Queda fuera de E2; se registra aquí por dependencia con E3 y E4.

## Resumen

**Lista de historias:** US-11 Reservar; US-12 Desbloquear; US-13 Horario; US-14 Vehículo no disponible; US-15 Usuario bloqueado (interfaz); US-16 Préstamo activo; US-17 Batería mínima; US-18 Caducidad de reserva; US-19 Orden de validación; US-20 Devolver; US-21 Validar devolución; US-22 Batería al devolver; US-23 Excedido al devolver; US-24 Excedido en mantenimiento; US-25 Pantalla reservar y desbloquear; US-26 Pantalla devolver.

**Dependencias:** E1 (flota, estaciones, docks libres E1 R2); E3 R5 (bloqueo, a través de la interfaz de US-15) y E3 (importe y recargo usan `minutos`, `excedido` y el instante del exceso); E4 (AVERIADO, y R5 y R7 que modifican E2 y E3, por revisar al planificar E4).

**Reglas sin cubrir:** ninguna (R1 a R12 tienen criterio). Ninguna historia está BLOQUEADA.
