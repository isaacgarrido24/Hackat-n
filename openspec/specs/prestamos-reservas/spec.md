# prestamos-reservas Specification

## Purpose

Define cómo los usuarios reservan, desbloquean y devuelven vehículos de BiciCampus y qué reglas de negocio se validan en cada paso. Esta versión cubre solo la reserva de 10 minutos.

## Requirements

### Requirement: Reservar un vehículo disponible
La API SHALL permitir reservar un vehículo en estado `DISPONIBLE` mediante `POST /api/vehiculos/:id/reservar`. La respuesta SHALL ser 201 con el vehículo en estado `RESERVADO` y la reserva creada.

#### Scenario: Reserva de un patinete disponible
- **WHEN** son las 09:10, u1 no tiene reserva ni préstamo en curso y hace `POST /api/vehiculos/P-002/reservar` con P-002 `DISPONIBLE` y batería 96 %
- **THEN** la respuesta es 201 con el vehículo P-002 en estado `RESERVADO`
- **AND** existe una reserva `ACTIVA` de u1 sobre P-002 con `creadaEn` 09:10 y `expiraEn` 09:20

### Requirement: Duración de la reserva
Una reserva SHALL durar 10 minutos: `expiraEn` es `creadaEn` más 10 minutos, calculado con el reloj inyectable.

#### Scenario: Expiración a los 10 minutos
- **WHEN** u1 reserva un vehículo a las 09:10
- **THEN** la reserva tiene `expiraEn` a las 09:20 (Europe/Madrid)

### Requirement: Rechazar vehículos no disponibles
La API SHALL responder 409 con `{ code: "VEHICULO_NO_DISPONIBLE", message }` cuando se intente reservar un vehículo que no esté `DISPONIBLE`, y no SHALL crear ninguna reserva ni cambiar su estado.

#### Scenario: Vehículo ya reservado por otro
- **GIVEN** P-002 está `RESERVADO` por u1
- **WHEN** u2 hace `POST /api/vehiculos/P-002/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
- **AND** P-002 sigue `RESERVADO` por u1 y no se crea otra reserva

### Requirement: Vehículo inexistente
La API SHALL responder 404 con `{ code, message }` cuando el vehículo indicado no exista.

#### Scenario: Reservar un vehículo inexistente
- **WHEN** u1 hace `POST /api/vehiculos/B-999/reservar` y B-999 no existe
- **THEN** la respuesta es 404 con `{ code, message }`
- **AND** no se crea ninguna reserva

### Requirement: Desbloquear un vehículo disponible
La API SHALL permitir desbloquear un vehículo `DISPONIBLE` mediante `POST /api/vehiculos/:id/desbloquear`. La respuesta SHALL ser 201 con el vehículo en estado `EN_USO` y el préstamo creado.

#### Scenario: Desbloqueo directo desde DISPONIBLE
- **WHEN** son las 09:10, u1 no tiene préstamo ni reserva en curso y hace `POST /api/vehiculos/B-001/desbloquear` con B-001 `DISPONIBLE` en una estación
- **THEN** la respuesta es 201 con el vehículo B-001 en estado `EN_USO`
- **AND** el préstamo incluye código `BC-XXXX`, inicio 09:10, fin null, minutos null y excedido false
- **AND** el préstamo queda `EN_CURSO` con `estacionOrigenId` igual a la estación de B-001 y `estacionDestinoId` null

### Requirement: Desbloquear la propia reserva
La API SHALL permitir desbloquear un vehículo `RESERVADO` cuando la reserva activa sea del mismo usuario, y la reserva SHALL pasar a `CONSUMIDA`.

#### Scenario: Desbloqueo de mi propia reserva
- **GIVEN** P-002 está `RESERVADO` por u1 con una reserva `ACTIVA` que expira a las 09:20 y son las 09:15
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 201 con P-002 en estado `EN_USO` y el préstamo con código `BC-XXXX`
- **AND** la reserva pasa a `CONSUMIDA`

### Requirement: Rechazar vehículos no desbloqueables
La API SHALL responder 409 con `{ code: "VEHICULO_NO_DISPONIBLE", message }` cuando el vehículo no esté `DISPONIBLE` ni `RESERVADO` por el mismo usuario, sin crear préstamo ni cambiar estados.

#### Scenario: Desbloqueo de una reserva ajena
- **GIVEN** P-003 está `RESERVADO` por u1
- **WHEN** u2 hace `POST /api/vehiculos/P-003/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
- **AND** P-003 sigue `RESERVADO` por u1 y no se crea ningún préstamo

### Requirement: Código de préstamo único
Cada préstamo SHALL tener un código único con el formato `BC-` seguido de 4 caracteres alfanuméricos en mayúsculas.

#### Scenario: El código no se repite
- **GIVEN** existe un préstamo con código `BC-7K3Q`
- **WHEN** se crea otro préstamo
- **THEN** su código es distinto de `BC-7K3Q` y cumple el formato `BC-` + 4 caracteres alfanuméricos en mayúsculas

### Requirement: Desbloquear un vehículo inexistente
La API SHALL responder 404 con `{ code, message }` cuando el vehículo indicado no exista.

#### Scenario: Vehículo inexistente
- **WHEN** u1 hace `POST /api/vehiculos/B-999/desbloquear` y B-999 no existe
- **THEN** la respuesta es 404 con `{ code, message }`
- **AND** no se crea ningún préstamo

### Requirement: Horario de servicio
La API SHALL permitir reservar y desbloquear solo en el intervalo [07:00, 22:00) de Europe/Madrid, todos los días. Fuera de él SHALL responder 409 con `{ code: "FUERA_DE_SERVICIO", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Desbloqueo de noche
- **GIVEN** son las 22:05 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO`

#### Scenario: Reserva de madrugada
- **GIVEN** son las 06:59 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/reservar`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO`
- **AND** B-003 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Límite de apertura
- **GIVEN** son las 07:00 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/reservar`
- **THEN** la respuesta es 201

#### Scenario: Último minuto de servicio
- **GIVEN** son las 21:59 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: Las 22:00:00 exactas están fuera de servicio
- **GIVEN** son las 22:00:00 y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO`

### Requirement: El horario se evalúa en Europe/Madrid
La API SHALL evaluar el horario de servicio en la hora local de Europe/Madrid, calculada a partir del reloj inyectable, sin depender de la zona horaria del servidor y respetando el cambio horario de invierno y verano.

#### Scenario: Hora local en invierno
- **GIVEN** el reloj inyectado marca 2026-12-01 21:30 Europe/Madrid (20:30Z)
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: Hora local en verano
- **GIVEN** el reloj inyectado marca 2026-07-01 21:30 Europe/Madrid (19:30Z) y B-003 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201
- **AND** a las 22:30 Europe/Madrid (20:30Z) la misma petición da 409 con code `FUERA_DE_SERVICIO`

### Requirement: El horario se valida antes que la disponibilidad
El horario de servicio SHALL comprobarse antes que el estado del vehículo, de modo que fuera de horario se responda `FUERA_DE_SERVICIO` aunque el vehículo tampoco esté disponible.

#### Scenario: Fuera de horario y vehículo no disponible
- **GIVEN** son las 22:05 y P-003 está `RESERVADO` por u1
- **WHEN** u2 hace `POST /api/vehiculos/P-003/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `VEHICULO_NO_DISPONIBLE`

### Requirement: Batería mínima del patinete
La API SHALL exigir una batería de al menos el 20 % para reservar o desbloquear un patinete. Con menos, SHALL responder 409 con `{ code: "BATERIA_INSUFICIENTE", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Desbloqueo con batería al 19 %
- **GIVEN** P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `BATERIA_INSUFICIENTE`
- **AND** P-018 sigue `DISPONIBLE` y no se crea ningún préstamo

#### Scenario: Reserva con batería al 19 %
- **GIVEN** P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/reservar`
- **THEN** la respuesta es 409 con code `BATERIA_INSUFICIENTE`
- **AND** P-018 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Batería al 20 % exacto
- **GIVEN** P-017 está `DISPONIBLE` con batería 20 %
- **WHEN** u1 hace `POST /api/vehiculos/P-017/desbloquear`
- **THEN** la respuesta es 201

### Requirement: Las bicis no tienen límite de batería
La API SHALL ignorar la batería mínima para las bicis, cuya batería es nula.

#### Scenario: Bici con batería nula
- **GIVEN** B-003 es una `BICI` con batería nula y está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-003/desbloquear`
- **THEN** la respuesta es 201

### Requirement: La batería se valida después de la disponibilidad
La batería mínima SHALL comprobarse después del estado del vehículo (R2), de modo que un patinete no disponible responda `VEHICULO_NO_DISPONIBLE` aunque además tenga la batería baja.

#### Scenario: Patinete reservado por otro y con batería baja
- **GIVEN** P-018 está `RESERVADO` por u1 con batería 19 %
- **WHEN** u2 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `BATERIA_INSUFICIENTE`

### Requirement: Una sola reserva o préstamo en curso por usuario
La API SHALL rechazar reservar o desbloquear a un usuario que ya tenga un préstamo `EN_CURSO` o una reserva `ACTIVA` sobre otro vehículo, con 409 y `{ code: "PRESTAMO_ACTIVO", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Reservar con un préstamo en curso
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO` y B-002 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-002/reservar`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO`
- **AND** B-002 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Desbloquear con una reserva activa de otro vehículo
- **GIVEN** u1 tiene una reserva `ACTIVA` sobre P-002 y B-002 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/B-002/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO`
- **AND** B-002 sigue `DISPONIBLE` y no se crea ningún préstamo

### Requirement: Solo cuentan los préstamos y reservas en curso
Un préstamo `FINALIZADO` SHALL NOT contar para el límite de un vehículo por usuario, y el límite SHALL aplicarse a cada usuario por separado.

#### Scenario: Tras devolver se puede volver a coger
- **GIVEN** u1 devolvió B-001 y su préstamo está `FINALIZADO`
- **WHEN** u1 hace `POST /api/vehiculos/B-002/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: Otro usuario no se ve afectado
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO`
- **WHEN** u2 hace `POST /api/vehiculos/B-002/desbloquear`
- **THEN** la respuesta es 201

### Requirement: La reserva propia del mismo vehículo no cuenta
La reserva `ACTIVA` del propio usuario sobre el vehículo que desbloquea SHALL NOT contar como reserva en curso a efectos del límite.

#### Scenario: Desbloquear mi propia reserva
- **GIVEN** u1 tiene una reserva `ACTIVA` sobre P-002 y son las 09:15
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 201 y no `PRESTAMO_ACTIVO`

### Requirement: El límite se valida tras la disponibilidad y antes de la batería
El límite de un vehículo por usuario SHALL comprobarse después del estado del vehículo (R2) y antes de la batería mínima (R5).

#### Scenario: Vehículo no disponible gana al límite
- **GIVEN** u1 tiene un préstamo `EN_CURSO` y P-003 está `RESERVADO` por u2
- **WHEN** u1 hace `POST /api/vehiculos/P-003/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `PRESTAMO_ACTIVO`

#### Scenario: El límite gana a la batería
- **GIVEN** u1 tiene un préstamo `EN_CURSO` y P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `BATERIA_INSUFICIENTE`

### Requirement: Usuario bloqueado no puede reservar ni desbloquear
La API SHALL rechazar reservar y desbloquear a un usuario que el puerto de bloqueos declare bloqueado en el instante actual, con 409 y `{ code: "USUARIO_BLOQUEADO", message }`, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Reservar estando bloqueado
- **GIVEN** el puerto de bloqueos declara bloqueado a u3 y B-004 está `DISPONIBLE`
- **WHEN** u3 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO`
- **AND** B-004 sigue `DISPONIBLE` y no se crea ninguna reserva

#### Scenario: Desbloquear estando bloqueado
- **GIVEN** el puerto de bloqueos declara bloqueado a u3 y B-004 está `DISPONIBLE`
- **WHEN** u3 hace `POST /api/vehiculos/B-004/desbloquear`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO`
- **AND** B-004 sigue `DISPONIBLE` y no se crea ningún préstamo

#### Scenario: Un usuario no bloqueado no se ve afectado
- **GIVEN** el puerto de bloqueos declara bloqueado a u3 y no a u1
- **WHEN** u1 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 201

### Requirement: Sin implementación de bloqueos nadie está bloqueado
Cuando no se inyecte ninguna implementación del puerto de bloqueos, la API SHALL usar una por defecto que no bloquea a ningún usuario.

#### Scenario: Implementación por defecto
- **GIVEN** no hay implementación de bloqueos inyectada
- **WHEN** u1 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 201

### Requirement: El bloqueo se valida después de la disponibilidad y antes del límite y la batería
El bloqueo de usuario SHALL comprobarse después del estado del vehículo (R2), antes del límite de un vehículo por usuario (R4) y antes de la batería mínima (R5).

#### Scenario: Vehículo no disponible gana al bloqueo
- **GIVEN** el puerto declara bloqueado a u3 y P-003 está `RESERVADO` por u2
- **WHEN** u3 hace `POST /api/vehiculos/P-003/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `USUARIO_BLOQUEADO`

#### Scenario: El bloqueo gana al límite de un vehículo
- **GIVEN** el puerto declara bloqueado a u3, que además tiene un préstamo `EN_CURSO`
- **WHEN** u3 hace `POST /api/vehiculos/B-004/reservar`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO` y no `PRESTAMO_ACTIVO`

#### Scenario: El bloqueo gana a la batería
- **GIVEN** el puerto declara bloqueado a u3 y P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u3 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO` y no `BATERIA_INSUFICIENTE`

### Requirement: Estados no disponibles al desbloquear y reservar
La API SHALL responder 409 con `{ code: "VEHICULO_NO_DISPONIBLE", message }` cuando el vehículo esté `AVERIADO` o `EN_USO`, tanto al reservar como al desbloquear, sin crear reserva ni préstamo ni cambiar estados.

#### Scenario: Desbloquear un vehículo averiado
- **GIVEN** B-060 está `AVERIADO`
- **WHEN** u2 hace `POST /api/vehiculos/B-060/desbloquear`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
- **AND** B-060 sigue `AVERIADO` y no se crea ningún préstamo

#### Scenario: Reservar un vehículo en uso
- **GIVEN** B-001 está `EN_USO` por u1
- **WHEN** u2 hace `POST /api/vehiculos/B-001/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
- **AND** B-001 sigue `EN_USO` y no se crea ninguna reserva

### Requirement: Reservar un vehículo ya reservado por uno mismo
La API SHALL rechazar reservar un vehículo `RESERVADO` aunque el titular de la reserva sea el mismo usuario, con 409 `VEHICULO_NO_DISPONIBLE`.

#### Scenario: Reservar de nuevo la propia reserva
- **GIVEN** P-002 está `RESERVADO` por u1
- **WHEN** u1 hace `POST /api/vehiculos/P-002/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

### Requirement: Desbloquear la propia reserva activa sigue siendo válido
La API SHALL permitir desbloquear un vehículo `RESERVADO` por el mismo usuario con una reserva `ACTIVA`.

#### Scenario: Desbloquear la reserva propia
- **GIVEN** P-002 está `RESERVADO` por u1 y la reserva sigue `ACTIVA`
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 201

### Requirement: El mantenimiento marca los préstamos que superan 4 h
La API SHALL exponer `POST /api/mantenimiento/ejecutar`, que marca `excedido = true` en cada préstamo `EN_CURSO` cuya duración, medida con el reloj inyectable, supere 4 h estrictas. El préstamo SHALL seguir `EN_CURSO`.

#### Scenario: Préstamo en curso de más de 4 h
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:30 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la respuesta es de éxito
- **AND** el préstamo sigue `EN_CURSO` con `excedido = true`

#### Scenario: Préstamo de menos de 4 h
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:00 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** el préstamo tiene `excedido = false`

#### Scenario: Exactamente 4 h no se marca
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:10 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** el préstamo tiene `excedido = false`

### Requirement: El mantenimiento es repetible
Ejecutar el mantenimiento de nuevo SHALL dejar el préstamo ya marcado con `excedido = true`, sin cambiar su instante de exceso ni producir otros efectos.

#### Scenario: Segunda ejecución
- **GIVEN** el mantenimiento ya marcó el préstamo de u1 como excedido
- **WHEN** se vuelve a ejecutar `POST /api/mantenimiento/ejecutar`
- **THEN** el préstamo sigue con `excedido = true` y el instante de exceso no cambia

### Requirement: El mantenimiento no depende del rol ni de procesos externos
El endpoint de mantenimiento SHALL aceptar a cualquier usuario identificado, incluido un USUARIO, sin responder `ROL_NO_AUTORIZADO`, y su resultado SHALL depender solo del reloj inyectado.

#### Scenario: Un USUARIO lanza el mantenimiento
- **GIVEN** el reloj está inyectado y avanzado más de 4 h sobre el inicio de un préstamo `EN_CURSO` de u1
- **WHEN** u1 (rol USUARIO) hace `POST /api/mantenimiento/ejecutar`
- **THEN** la respuesta es de éxito y no `ROL_NO_AUTORIZADO`

### Requirement: El exceso cuenta desde inicio más 4 h
El instante desde el que un préstamo cuenta como excedido SHALL ser `inicio + 4 h`, no el momento en que el mantenimiento lo detecta. La respuesta del mantenimiento SHALL indicar ese instante para cada préstamo marcado.

#### Scenario: Instante del exceso
- **GIVEN** u1 tiene un préstamo `EN_CURSO` iniciado a las 09:10
- **WHEN** a las 13:30 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la respuesta indica para ese préstamo el instante de exceso 13:10 (hora de Madrid, ISO) y no 13:30

### Requirement: Devolver un vehículo y finalizar el préstamo
La API SHALL exponer `POST /api/prestamos/:id/devolver` con `{ estacionId }`. Para un préstamo `EN_CURSO`, SHALL responder 200 con el vehículo en estado `DISPONIBLE` en esa estación y con el préstamo `FINALIZADO` que incluye código, inicio, fin, `minutos`, `excedido` y `estacionDestinoId`.

#### Scenario: Devolución correcta
- **GIVEN** u1 desbloqueó B-001 a las 09:10 y su préstamo está `EN_CURSO`
- **AND** ST-05 está activa y tiene al menos un dock libre
- **WHEN** a las 09:50 u1 hace `POST /api/prestamos/:id/devolver` con `{ "estacionId": "ST-05" }`
- **THEN** la respuesta es 200 con el vehículo B-001 `DISPONIBLE` en ST-05
- **AND** el préstamo tiene código `BC-xxxx`, inicio 09:10, fin 09:50, `minutos` 40 y `excedido` false
- **AND** el préstamo queda `FINALIZADO` con `estacionDestinoId` ST-05

### Requirement: Los minutos se redondean hacia arriba
La API SHALL calcular `minutos` como los segundos transcurridos entre inicio y fin divididos entre 60 y redondeados hacia arriba.

#### Scenario: Medio minuto más
- **GIVEN** u1 desbloqueó B-001 a las 09:10:00
- **WHEN** a las 09:50:30 u1 devuelve en ST-05
- **THEN** `minutos` es 41

### Requirement: Se puede devolver fuera del horario de servicio
La API SHALL permitir devolver a cualquier hora; el horario de servicio no se aplica a la devolución.

#### Scenario: Devolución a las 22:30
- **GIVEN** u1 tiene un préstamo `EN_CURSO` de B-001 y son las 22:30
- **WHEN** u1 devuelve en ST-05, activa y con dock libre
- **THEN** la respuesta es 200 y el préstamo queda `FINALIZADO`

### Requirement: Un préstamo finalizado no se devuelve de nuevo
La API SHALL responder 409 con `{ code: "PRESTAMO_YA_FINALIZADO", message }` al devolver un préstamo `FINALIZADO`, sin cambiar el vehículo ni el préstamo.

#### Scenario: Segunda devolución
- **GIVEN** el préstamo de u1 sobre B-001 está `FINALIZADO`
- **WHEN** u1 vuelve a hacer `POST /api/prestamos/:id/devolver`
- **THEN** la respuesta es 409 con code `PRESTAMO_YA_FINALIZADO`
- **AND** el vehículo y el préstamo no cambian

### Requirement: Devolver un préstamo inexistente
La API SHALL responder 404 con `{ code, message }` cuando el préstamo no exista.

#### Scenario: Préstamo inexistente
- **GIVEN** no existe el préstamo `no-existe`
- **WHEN** u1 hace `POST /api/prestamos/no-existe/devolver` con `{ "estacionId": "ST-05" }`
- **THEN** la respuesta es 404 con `{ code, message }`

### Requirement: Solo el titular puede devolver
La API SHALL responder 409 con `{ code: "NO_ES_TITULAR", message }` cuando quien devuelve no sea el titular del préstamo, sin cambiar el préstamo ni el vehículo.

#### Scenario: Devuelve otro usuario
- **GIVEN** u1 tiene un préstamo `EN_CURSO` de B-001
- **WHEN** u2 hace `POST /api/prestamos/:id/devolver` con `{ "estacionId": "ST-05" }`
- **THEN** la respuesta es 409 con code `NO_ES_TITULAR`
- **AND** el préstamo sigue `EN_CURSO` y B-001 sigue `EN_USO`

### Requirement: La estación de devolución debe existir y estar activa
La API SHALL responder 409 con `{ code: "ESTACION_NO_OPERATIVA", message }` cuando la estación esté inactiva o no exista, sin cambiar el préstamo ni el vehículo.

#### Scenario: Estación inactiva
- **GIVEN** ST-09 está inactiva
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-09" }`
- **THEN** la respuesta es 409 con code `ESTACION_NO_OPERATIVA`

#### Scenario: Estación inexistente
- **GIVEN** no existe la estación ST-99
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-99" }`
- **THEN** la respuesta es 409 con code `ESTACION_NO_OPERATIVA`

### Requirement: La estación de devolución debe tener un dock libre
La API SHALL responder 409 con `{ code: "ESTACION_LLENA", message }` cuando la estación no tenga docks libres. Los docks libres son la capacidad menos los vehículos `DISPONIBLE`, `RESERVADO` y `AVERIADO` presentes en la estación; los `EN_USO` no cuentan.

#### Scenario: Estación llena
- **GIVEN** ST-07 tiene 12 vehículos presentes y capacidad 12
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-07" }`
- **THEN** la respuesta es 409 con code `ESTACION_LLENA`

#### Scenario: Un único dock libre
- **GIVEN** ST-07 tiene 11 vehículos presentes y capacidad 12
- **WHEN** u1 devuelve su préstamo con `{ "estacionId": "ST-07" }`
- **THEN** la respuesta es 200

### Requirement: Orden de las validaciones de devolución
La API SHALL aplicar las validaciones de devolución en el orden titular, estación operativa y dock libre, y responder solo con el error de la primera incumplida.

#### Scenario: Otro titular y estación llena
- **GIVEN** u1 es titular y ST-07 no tiene docks libres
- **WHEN** u2 devuelve el préstamo de u1 con `{ "estacionId": "ST-07" }`
- **THEN** la respuesta es 409 con code `NO_ES_TITULAR` y no `ESTACION_LLENA`

#### Scenario: Estación inactiva y llena
- **GIVEN** una estación está inactiva y no tiene docks libres
- **WHEN** u1 devuelve su préstamo en esa estación
- **THEN** la respuesta es 409 con code `ESTACION_NO_OPERATIVA` y no `ESTACION_LLENA`

#### Scenario: Otro titular y estación inactiva
- **GIVEN** u1 es titular y ST-09 está inactiva
- **WHEN** u2 devuelve el préstamo de u1 con `{ "estacionId": "ST-09" }`
- **THEN** la respuesta es 409 con code `NO_ES_TITULAR` y no `ESTACION_NO_OPERATIVA`

### Requirement: La devolución descuenta la batería del patinete
Al devolver un patinete, la API SHALL bajar su batería `⌊minutos / 3⌋` puntos, con mínimo 0, donde `minutos` es la duración del préstamo redondeada hacia arriba. La respuesta SHALL mostrar la batería actualizada.

#### Scenario: Diez minutos de uso
- **GIVEN** u1 desbloqueó P-017 (batería 20 %) a las 09:10
- **WHEN** a las 09:20 u1 devuelve en una estación activa con dock libre
- **THEN** la batería de P-017 es 17 %
- **AND** la respuesta muestra `bateria` 17 en el vehículo

#### Scenario: Se agota exactamente
- **GIVEN** u1 desbloqueó P-017 (batería 20 %) a las 09:10
- **WHEN** a las 10:10 u1 devuelve (60 min)
- **THEN** la batería de P-017 es 0 %

#### Scenario: Nunca por debajo de 0
- **GIVEN** u1 desbloqueó P-017 (batería 20 %) a las 09:10
- **WHEN** a las 11:10 u1 devuelve (120 min)
- **THEN** la batería de P-017 es 0 % y no negativa

### Requirement: Menos de 3 minutos no gasta batería
La API SHALL dejar la batería sin cambios cuando el préstamo dure menos de 3 minutos.

#### Scenario: Dos minutos
- **GIVEN** u1 desbloqueó P-002 (batería 96 %) a las 09:10
- **WHEN** a las 09:12 u1 devuelve
- **THEN** la batería de P-002 sigue en 96 %

### Requirement: La batería de una bici no cambia
La API SHALL dejar la batería nula de una bici sin cambios al devolverla.

#### Scenario: Devolver una bici
- **GIVEN** u1 desbloqueó B-001 (batería nula) a las 09:10
- **WHEN** a las 09:50 u1 devuelve
- **THEN** la batería de B-001 sigue siendo nula

### Requirement: El mantenimiento caduca las reservas vencidas
`POST /api/mantenimiento/ejecutar` SHALL pasar a `CADUCADA` toda reserva `ACTIVA` con `ahora >= expiraEn` y dejar `DISPONIBLE` su vehículo si estaba `RESERVADO`. Una reserva con `ahora < expiraEn` SHALL seguir `ACTIVA`. La respuesta SHALL conservar `marcados` e incluir `caducadas`.

#### Scenario: Caduca la reserva
- **GIVEN** u1 reservó P-002 a las 09:10 (`expiraEn` 09:20)
- **WHEN** a las 09:21 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la reserva pasa a `CADUCADA` y P-002 vuelve a `DISPONIBLE`
- **AND** la respuesta incluye la reserva en `caducadas`

#### Scenario: Una reserva vigente no caduca
- **GIVEN** u1 reservó P-002 a las 09:10 (`expiraEn` 09:20)
- **WHEN** a las 09:15 se hace `POST /api/mantenimiento/ejecutar`
- **THEN** la reserva sigue `ACTIVA` y P-002 sigue `RESERVADO`

### Requirement: Desbloquear una reserva caducada
Al desbloquear, la API SHALL responder 409 con `{ code: "RESERVA_CADUCADA", message }` cuando la reserva más reciente del usuario sobre ese vehículo esté caducada (`CADUCADA`, o `ACTIVA` con `ahora >= expiraEn`), aunque el vehículo esté `DISPONIBLE`. Esta validación SHALL aplicarse en último lugar, después de la batería.

#### Scenario: Reserva caducada y vehículo disponible
- **GIVEN** la reserva de u1 sobre P-002 está `CADUCADA` tras el mantenimiento de las 09:21 y P-002 está `DISPONIBLE`
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `RESERVA_CADUCADA`

#### Scenario: Pasado el minuto 10 sin mantenimiento
- **GIVEN** u1 reservó P-002 a las 09:10 y nadie ha ejecutado el mantenimiento
- **WHEN** a las 09:21 u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `RESERVA_CADUCADA`

### Requirement: Vigencia exacta de la reserva
Una reserva SHALL estar vigente solo si `ahora < expiraEn`.

#### Scenario: Un segundo antes de expirar
- **GIVEN** u1 reservó P-002 a las 09:10:00 (`expiraEn` 09:20:00)
- **WHEN** a las 09:19:59 u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 201

#### Scenario: A las 09:20:00 exactas
- **GIVEN** u1 reservó P-002 a las 09:10:00 (`expiraEn` 09:20:00)
- **WHEN** a las 09:20:00 u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `RESERVA_CADUCADA`

### Requirement: La devolución marca el exceso de 4 h
Al devolver, la API SHALL marcar el préstamo `excedido = true` cuando su duración supere 4 h estrictas (ahora > inicio + 4 h), con `minutos` redondeados hacia arriba, y `excedido = false` en caso contrario. Un préstamo ya marcado como excedido por el mantenimiento SHALL seguir excedido.

#### Scenario: Préstamo de 4 h 20 min
- **GIVEN** u1 desbloqueó un vehículo a las 09:10
- **WHEN** a las 13:30 u1 lo devuelve en una estación activa con dock libre
- **THEN** el préstamo queda con `excedido` true y `minutos` 260

#### Scenario: Exactamente 4 h no es exceso
- **GIVEN** u1 desbloqueó a las 09:10
- **WHEN** a las 13:10 u1 devuelve (240 min)
- **THEN** `excedido` es false

#### Scenario: Un segundo más de 4 h es exceso
- **GIVEN** u1 desbloqueó a las 09:10:00
- **WHEN** a las 13:10:01 u1 devuelve
- **THEN** `excedido` es true

#### Scenario: Préstamo corto
- **GIVEN** u1 desbloqueó B-001 a las 09:10
- **WHEN** a las 09:50 u1 devuelve
- **THEN** `excedido` es false

#### Scenario: Ya marcado por el mantenimiento
- **GIVEN** el mantenimiento marcó como excedido el préstamo de u1
- **WHEN** u1 lo devuelve
- **THEN** `excedido` sigue siendo true

### Requirement: El exceso de la devolución cuenta desde inicio más 4 h
La respuesta de devolver SHALL incluir `excesoDesde` en el préstamo: el instante `inicio + 4 h` (ISO con offset de Madrid) si está excedido, y `null` si no. No SHALL ser el momento de la devolución.

#### Scenario: Instante del exceso
- **GIVEN** u1 desbloqueó un vehículo a las 09:10
- **WHEN** a las 13:30 u1 lo devuelve
- **THEN** el préstamo indica `excesoDesde` 13:10 (hora de Madrid) y no 13:30

#### Scenario: Sin exceso
- **GIVEN** u1 desbloqueó a las 09:10
- **WHEN** a las 09:50 u1 devuelve
- **THEN** `excesoDesde` es null

### Requirement: Orden de las validaciones al reservar y desbloquear
Al reservar y desbloquear, la API SHALL aplicar las validaciones en el orden horario de servicio (R1), vehículo disponible (R2), usuario bloqueado (R3), un solo préstamo o reserva en curso (R4), batería mínima (R5) y, solo al desbloquear, reserva caducada (R6), y SHALL responder únicamente con el error de la primera regla incumplida.

#### Scenario: Fuera de horario y vehículo averiado
- **GIVEN** son las 22:05 y B-060 está `AVERIADO`
- **WHEN** u2 hace `POST /api/vehiculos/B-060/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `VEHICULO_NO_DISPONIBLE`

#### Scenario: Vehículo no disponible y préstamo activo
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO` y B-060 está `AVERIADO`
- **WHEN** u1 hace `POST /api/vehiculos/B-060/reservar`
- **THEN** la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE` y no `PRESTAMO_ACTIVO`

#### Scenario: Préstamo activo y batería baja
- **GIVEN** u1 tiene B-001 en préstamo `EN_CURSO` y P-018 está `DISPONIBLE` con batería 19 %
- **WHEN** u1 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `BATERIA_INSUFICIENTE`

#### Scenario: Usuario bloqueado y batería baja
- **GIVEN** el puerto de usuario bloqueado declara bloqueado a u3 y P-018 tiene batería 19 %
- **WHEN** u3 hace `POST /api/vehiculos/P-018/desbloquear`
- **THEN** la respuesta es 409 con code `USUARIO_BLOQUEADO` y no `BATERIA_INSUFICIENTE`

#### Scenario: Préstamo activo y reserva caducada
- **GIVEN** la reserva de u1 sobre P-002 está `CADUCADA` y P-002 está `DISPONIBLE`
- **AND** u1 tiene después B-001 en préstamo `EN_CURSO`
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `PRESTAMO_ACTIVO` y no `RESERVA_CADUCADA`

#### Scenario: Fuera de horario y reserva caducada
- **GIVEN** la reserva de u1 sobre P-002 está `CADUCADA` y son las 22:05
- **WHEN** u1 hace `POST /api/vehiculos/P-002/desbloquear`
- **THEN** la respuesta es 409 con code `FUERA_DE_SERVICIO` y no `RESERVA_CADUCADA`
