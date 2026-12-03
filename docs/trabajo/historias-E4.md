ESTADO: APROBADO

# Historias de la épica E4 · Incidencias, mantenimiento y panel de flota

Fuente: `docs/epicas/E4.md` (contexto: `docs/epicas/E0.md`). Numeración US-41 a US-59 (rango asignado; se usan las 19).

Convenciones aplicadas (de `.claude/memory/decisiones.md`, Base común confirmada):
- Rutas bajo `/api`; usuario de demo en la cabecera `X-Usuario-Id` (u1 a u5). Errores de negocio `{ code, message }`.
- HTTP: 422 para `DESCRIPCION_INVALIDA` y `TIPO_NO_APLICABLE`; 409 para `INCIDENCIA_DUPLICADA`, `LIMITE_INCIDENCIAS`, `ROL_NO_AUTORIZADO` y `TRANSICION_INVALIDA`; 404 para recurso inexistente (vehículo o incidencia). El HTTP de éxito de cada endpoint no lo fija la épica: se usa 201 para crear (lo dice el ejemplo «Grave») y 200 para consultar o cambiar (ver Dudas D-4).
- Reloj de los ejemplos: martes 1-dic-2026, 09:10 Europe/Madrid, estado semilla (E1 y datos semilla: B-060 `AVERIADO` en ST-08 con su incidencia `FRENOS` abierta de u2 del 29-nov-2026).
- Historias BLOQUEADAS: ninguna. Las ambigüedades están en `## Dudas`; los criterios afectados lo indican.

## Tabla de historias

| US | Título | Reglas | Prioridad | Est. | Dependencias |
|---|---|---|---|---|---|
| US-41 | Reportar una incidencia sobre un vehículo (API) | tabla tipo/gravedad | alta | S | E1 (vehículos) |
| US-42 | Validar la descripción de la incidencia | R1 | alta | S | US-41 |
| US-43 | Rechazar `BATERIA` sobre una bici | R2 | alta | S | US-41, E1 (tipo de vehículo) |
| US-44 | Impedir incidencias duplicadas sin resolver | R3 | alta | S | US-41, US-51 (qué es «resuelta») |
| US-45 | Limitar a 5 incidencias por usuario y día | R4 | media | S | US-41, reloj inyectable |
| US-46 | Aplicar la gravedad al estado del vehículo y anular la reserva | R5, R6 | alta | M | US-41; E2 R2 (`AVERIADO` no reservable ni desbloqueable), E2 US-11 (reserva) |
| US-47 | Dejar `AVERIADO` al devolver el vehículo que se averió en uso | R5 | alta | M | US-46; E2 R10 (devolución, US-20); E2 R2 |
| US-48 | No cobrar el viaje cuando el titular reporta una avería grave | R7 | alta | M | US-46, US-47; E2 R10 (US-20); E3 R1 a R4 (importe y recargo, US-31 a US-35); E3 R3 (tope, ver D-1) |
| US-49 | Consultar la cola de incidencias del operario (API) | R8, R10 | alta | M | US-41; semilla de B-060 |
| US-50 | Cambiar el estado de una incidencia (ciclo de vida) | R8, R9 | alta | M | US-49 |
| US-51 | Devolver el vehículo a `DISPONIBLE` al resolver | R11 | alta | M | US-50, US-46; E2 R2 |
| US-52 | Recargar la batería al resolver una incidencia `BATERIA` | R11 | media | S | US-50, US-51; E2 R5 (batería mínima, US-17) |
| US-53 | Panel (API): acceso del gestor y disponibilidad de flota | Panel (permisos, disponibilidad) | media | M | US-46; E1 (flota); E2 (estados) |
| US-54 | Panel (API): viajes de hoy e ingresos de hoy | Panel (viajes, ingresos) | media | M | E2 R10 (`inicio`, `fin`); E3 R1 a R4 (calcula `importeCent` y `recargoCent`); US-48 |
| US-55 | Panel (API): incidencias abiertas con desglose | Panel (incidencias) | media | S | US-41, US-50 |
| US-56 | Panel (API): top 3 estaciones por salidas en 7 días | Panel (top 3) | baja | M | E2 R10 (`estacionOrigenId`); E1 (nombres de estación) |
| US-57 | Pantalla de reporte de incidencia | R1 a R4 (avisos) | media | M | US-41 a US-45 (contrato en `docs/trabajo/contrato-E4.md`, cuando exista) |
| US-58 | Pantalla de cola del operario | R8, R9, R10 | media | M | US-49, US-50 |
| US-59 | Pantalla del panel de flota | Panel (todos los KPI) | baja | M | US-53 a US-56 |

Dependencias entre épicas: E4 R5 y R7 modifican E2 y E3 (la devolución de E2 R10 deja `AVERIADO` en lugar de `DISPONIBLE`; el viaje no cobrado fuerza `importeCent = 0` y `recargoCent = 0` de E3). R5 y R7 se apoyan en las reglas de estado de E2 R2 (un vehículo `AVERIADO` no se reserva ni se desbloquea; E2 US-14 solo lo rechaza y la gestión de `AVERIADO` es de E4). E2 US-16 (R4, un préstamo en curso) debe revisarse porque R7 cierra el cobro pero no cambia qué cuenta como «en curso». El panel suma importes que calcula E3.

---

## [US-41] Reportar una incidencia sobre un vehículo (API)
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero reportar una incidencia sobre un vehículo con su tipo y una descripción para que el operario sepa qué tiene que arreglar.

**Criterios de aceptación**

    Escenario: CA1 Tipos graves   # Cubre tabla Tipo/Gravedad de E4
      Dado que son las 09:10 y B-003 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-003/incidencias con { tipo: "PINCHAZO", descripcion: "Rueda delantera pinchada" }
      Entonces la respuesta es 201 con una incidencia de gravedad `GRAVE`
      # Mismo resultado para FRENOS (gravedad `GRAVE`), sobre B-005 con "Freno trasero flojo"

    Esquema del escenario: CA2 Tipos leves   # Cubre tabla Tipo/Gravedad de E4
      Dado que son las 09:10 y <vehiculo> está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/<vehiculo>/incidencias con { tipo: "<tipo>", descripcion: "Descripción válida" }
      Entonces la respuesta es 201 con una incidencia de gravedad `LEVE`
      Ejemplos:
        | tipo    | vehiculo |
        | BATERIA | P-018    |
        | LUCES   | B-004    |
        | CADENA  | B-005    |
        | OTRO    | B-006    |

    Escenario: CA3 Campos de la incidencia creada   # Cubre diccionario de datos `Incidencia` de E4
      Dado que son las 09:10 y B-004 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-004/incidencias con { tipo: "LUCES", descripcion: "Luz trasera no enciende" }
      Entonces la respuesta es 201 con `vehiculoId` = "B-004", `usuarioId` = "u1", `tipo` = "LUCES", `gravedad` = "LEVE", `estado` = "ABIERTA", `creadaEn` = 09:10 y `resueltaEn` = null

    Escenario: CA4 Vehículo inexistente   # Cubre tabla Tipo/Gravedad de E4 (404 de decisiones.md)
      Dado que no existe el vehículo B-999
      Cuando u1 hace POST /api/vehiculos/B-999/incidencias con { tipo: "LUCES", descripcion: "Luz trasera no enciende" }
      Entonces la respuesta es 404 con `{ code, message }`

**Prioridad:** alta · **Estimación:** S
**Dependencias:** E1 (flota semilla). Las validaciones de US-42 a US-45 se aplican a este endpoint.

---

## [US-42] Validar la descripción de la incidencia
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero que se me avise si mi descripción es demasiado corta o larga para escribir un aviso útil.

**Criterios de aceptación**

    Escenario: CA1 Descripción demasiado corta (caso Corta)   # Cubre R1 de E4
      Dado que son las 09:10 y B-005 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-005/incidencias con { tipo: "OTRO", descripcion: "mal" }
      Entonces la respuesta es 422 con code `DESCRIPCION_INVALIDA`

    Escenario: CA2 Descripción ausente   # Cubre R1 de E4
      Dado que B-005 está DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-005/incidencias con { tipo: "OTRO" } sin `descripcion`
      Entonces la respuesta es 422 con code `DESCRIPCION_INVALIDA`

    Escenario: CA3 Límite inferior: 4 frente a 5 caracteres   # Cubre R1 de E4
      Dado que B-005 está DISPONIBLE
      Cuando u1 envía tipo "OTRO" con descripcion "abcd" (4 caracteres)
      Entonces la respuesta es 422 con code `DESCRIPCION_INVALIDA`
      # Con descripcion "abcde" (5 caracteres) la respuesta es 201

    Escenario: CA4 Límite superior: 200 caracteres   # Cubre R1 de E4
      Dado que B-005 está DISPONIBLE
      Cuando u1 envía tipo "OTRO" con una descripcion de exactamente 200 caracteres
      Entonces la respuesta es 201

    Escenario: CA5 Límite superior: 201 caracteres   # Cubre R1 de E4
      Dado que B-005 está DISPONIBLE
      Cuando u1 envía tipo "OTRO" con una descripcion de 201 caracteres
      Entonces la respuesta es 422 con code `DESCRIPCION_INVALIDA`
      Y no se crea ninguna incidencia

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-41. Qué pasa con una descripción de solo espacios: ver D-6.

---

## [US-43] Rechazar `BATERIA` sobre una bici
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero que no se me deje reportar un problema de batería en una bici para no crear avisos sin sentido.

**Criterios de aceptación**

    Escenario: CA1 Batería en bici (caso Batería en bici)   # Cubre R2 de E4
      Dado que B-005 es una BICI DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-005/incidencias con { tipo: "BATERIA", descripcion: "Sin batería" }
      Entonces la respuesta es 422 con code `TIPO_NO_APLICABLE`
      Y no se crea ninguna incidencia

    Escenario: CA2 Batería en patinete   # Cubre R2 de E4
      Dado que P-018 es un PATINETE DISPONIBLE con batería 19 %
      Cuando u1 hace POST /api/vehiculos/P-018/incidencias con { tipo: "BATERIA", descripcion: "Se apaga sola" }
      Entonces la respuesta es 201

    Escenario: CA3 Otros tipos sí aplican a bicis   # Cubre R2 de E4
      Dado que B-005 es una BICI DISPONIBLE
      Cuando u1 hace POST /api/vehiculos/B-005/incidencias con { tipo: "CADENA", descripcion: "Cadena suelta" }
      Entonces la respuesta es 201

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-41; E1 (tipo de vehículo). Orden frente a R1, R3 y R4: ver D-5.

---

## [US-44] Impedir incidencias duplicadas sin resolver
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero que no se me deje repetir un aviso que sigue sin resolver para no saturar la cola.

**Criterios de aceptación**

    Escenario: CA1 Duplicada (caso Duplicada)   # Cubre R3 de E4
      Dado que u1 ya reportó `LUCES` sobre B-004 y la incidencia está `ABIERTA`
      Cuando u1 hace POST /api/vehiculos/B-004/incidencias con { tipo: "LUCES", descripcion: "Sigue sin luz" }
      Entonces la respuesta es 409 con code `INCIDENCIA_DUPLICADA`

    Escenario: CA2 Sigue siendo duplicada en reparación   # Cubre R3 de E4
      Dado que la incidencia `LUCES` de u1 sobre B-004 está `EN_REPARACION`
      Cuando u1 repite `LUCES` sobre B-004
      Entonces la respuesta es 409 con code `INCIDENCIA_DUPLICADA`

    Escenario: CA3 Tras resolverse ya se puede reportar de nuevo   # Cubre R3 de E4
      Dado que la incidencia `LUCES` de u1 sobre B-004 está `RESUELTA`
      Cuando u1 repite `LUCES` sobre B-004
      Entonces la respuesta es 201

    Escenario: CA4 Otro tipo sobre el mismo vehículo   # Cubre R3 de E4
      Dado que u1 tiene `LUCES` `ABIERTA` sobre B-004
      Cuando u1 reporta `CADENA` sobre B-004
      Entonces la respuesta es 201

    Escenario: CA5 El mismo tipo sobre otro vehículo   # Cubre R3 de E4
      Dado que u1 tiene `LUCES` `ABIERTA` sobre B-004
      Cuando u1 reporta `LUCES` sobre B-005
      Entonces la respuesta es 201

    Escenario: CA6 Otro usuario puede reportar el mismo tipo   # Cubre R3 de E4
      Dado que u1 tiene `LUCES` `ABIERTA` sobre B-004
      Cuando u2 reporta `LUCES` sobre B-004
      Entonces la respuesta es 201

**Prioridad:** alta · **Estimación:** S
**Dependencias:** US-41; US-50 (para llegar a `RESUELTA` en CA2 y CA3). La incidencia semilla de u2 sobre B-060: ver D-2.

---

## [US-45] Limitar a 5 incidencias por usuario y día
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como gestor del campus quiero un máximo de 5 incidencias por usuario y día para evitar el spam en la cola.

**Criterios de aceptación**

    Escenario: CA1 La quinta incidencia del día se acepta (límite exacto)   # Cubre R4 de E4
      Dado que u1 ha reportado hoy 4 incidencias `LEVE` válidas (LUCES y CADENA sobre B-004; OTRO y LUCES sobre B-005)
      Cuando u1 reporta `CADENA` sobre B-005
      Entonces la respuesta es 201

    Escenario: CA2 La sexta incidencia del día se rechaza   # Cubre R4 de E4
      Dado que u1 ya ha reportado hoy 5 incidencias
      Cuando u1 reporta `OTRO` sobre B-006 con "Timbre roto del todo"
      Entonces la respuesta es 409 con code `LIMITE_INCIDENCIAS`

    Escenario: CA3 El límite es por usuario   # Cubre R4 de E4
      Dado que u1 ya ha reportado hoy 5 incidencias
      Cuando u2 reporta `OTRO` sobre B-006 con "Timbre roto del todo"
      Entonces la respuesta es 201

    Escenario: CA4 A las 00:00 empieza otro día   # Cubre R4 de E4
      Dado que u1 reportó 5 incidencias el 1-dic-2026 y a las 23:59 recibe `LIMITE_INCIDENCIAS` en la sexta
      Cuando a las 00:00 del 2-dic-2026 (Europe/Madrid) u1 reporta `LUCES` sobre B-006
      Entonces la respuesta es 201

    Escenario: CA5 Las incidencias de días anteriores no cuentan   # Cubre R4 de E4
      Dado que la incidencia semilla de u2 es del 29-nov-2026
      Cuando u2 reporta 5 incidencias distintas el 1-dic-2026
      Entonces las 5 respuestas son 201

**Prioridad:** media · **Estimación:** S
**Dependencias:** US-41; reloj inyectable (E0). Si cuentan los intentos rechazados: ver D-7.

---

## [US-46] Aplicar la gravedad al estado del vehículo y anular la reserva
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero que un vehículo con avería grave deje de aparecer como disponible para que nadie lo coja roto.

**Criterios de aceptación**

    Escenario: CA1 Grave pone el vehículo en AVERIADO (caso Grave)   # Cubre R5 de E4
      Dado que son las 09:10 y B-003 está DISPONIBLE
      Cuando u1 reporta `PINCHAZO` sobre B-003 con "Rueda delantera pinchada"
      Entonces la respuesta es 201
      Y B-003 pasa a `AVERIADO`

    Escenario: CA2 Grave sobre un vehículo RESERVADO anula la reserva   # Cubre R5 de E4
      Dado que u2 tiene una reserva ACTIVA sobre B-005 (B-005 está RESERVADO)
      Cuando u1 reporta `FRENOS` sobre B-005 con "Frenos sin respuesta"
      Entonces B-005 pasa a `AVERIADO`
      Y la reserva de u2 deja de estar ACTIVA (anulada)

    Escenario: CA3 Un vehículo AVERIADO no se reserva ni se desbloquea   # Cubre R7 de E4 (segunda frase, E2 R2)
      Dado que B-003 está `AVERIADO` tras la incidencia del CA1
      Cuando u2 hace POST /api/vehiculos/B-003/desbloquear
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`
      # Lo mismo con POST /api/vehiculos/B-003/reservar

    Escenario: CA4 Leve no cambia el estado (caso Leve)   # Cubre R6 de E4
      Dado que son las 09:10 y B-004 está DISPONIBLE
      Cuando u1 reporta `LUCES` sobre B-004 con "Luz trasera no enciende"
      Entonces la respuesta es 201
      Y B-004 sigue `DISPONIBLE`

    Escenario: CA5 Leve sobre un vehículo RESERVADO deja la reserva   # Cubre R6 de E4
      Dado que u2 tiene una reserva ACTIVA sobre B-005 (B-005 está RESERVADO)
      Cuando u1 reporta `CADENA` sobre B-005 con "Cadena suelta"
      Entonces B-005 sigue RESERVADO y la reserva de u2 sigue ACTIVA

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-41; E2 R2 (rechazo de `AVERIADO`, E2 US-14) y E2 US-11 (reserva). Modifica el estado del vehículo definido en E1/E2 (estados en un único módulo). Estado de la reserva anulada: ver D-3.

---

## [US-47] Dejar `AVERIADO` al devolver el vehículo que se averió en uso
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero poder terminar mi viaje aunque alguien reporte una avería grave para devolver el vehículo, que quedará fuera de servicio.

**Criterios de aceptación**

    Escenario: CA1 Grave sobre un vehículo EN_USO no corta el préstamo   # Cubre R5 de E4
      Dado que u1 tiene B-006 EN_USO con su préstamo EN_CURSO
      Cuando u2 reporta `FRENOS` sobre B-006 con "Frenos sin respuesta"
      Entonces la respuesta es 201
      Y B-006 sigue EN_USO y el préstamo de u1 sigue EN_CURSO

    Escenario: CA2 Al devolver queda AVERIADO en la estación   # Cubre R5 de E4
      Dado que u1 tiene B-006 EN_USO y existe una incidencia `GRAVE` sin resolver sobre B-006
      Cuando u1 devuelve el préstamo en ST-05 (activa, con dock libre)
      Entonces la respuesta es 200 y el préstamo queda FINALIZADO
      Y B-006 queda `AVERIADO` en ST-05 y no `DISPONIBLE`

    Escenario: CA3 Con una incidencia leve el vehículo queda DISPONIBLE   # Cubre R6 de E4
      Dado que u1 tiene B-006 EN_USO y existe una incidencia `LEVE` (`LUCES`) sin resolver sobre B-006
      Cuando u1 devuelve el préstamo en ST-05
      Entonces B-006 queda `DISPONIBLE` en ST-05

    Escenario: CA4 El vehículo averiado devuelto no se puede desbloquear   # Cubre R5 de E4 (E2 R2)
      Dado que B-006 quedó `AVERIADO` en ST-05 tras la devolución del CA2
      Cuando u2 hace POST /api/vehiculos/B-006/desbloquear
      Entonces la respuesta es 409 con code `VEHICULO_NO_DISPONIBLE`

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-46; E2 R10 (devolución, E2 US-20) y E2 R2 (estados, E2 US-14). E4 R5 modifica el resultado de la devolución de E2. Resolver antes de devolver y dock ocupado: ver D-8.

---

## [US-48] No cobrar el viaje cuando el titular reporta una avería grave
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero que no se me cobre el viaje si el vehículo se avería en mi trayecto para no pagar por un vehículo roto.

**Criterios de aceptación**

    Escenario: CA1 Viaje en marcha con avería grave (caso En marcha)   # Cubre R7 de E4
      Dado que u1 tiene B-006 EN_USO con su préstamo EN_CURSO y reporta `FRENOS` con "Frenos sin respuesta"
      Cuando a los 12 minutos de iniciar el viaje u1 devuelve el préstamo en ST-05
      Entonces el préstamo queda con `importeCent` = 0 y `recargoCent` = 0
      Y B-006 queda `AVERIADO` en ST-05

    Escenario: CA2 Patinete que se avería a los 10 minutos   # Cubre R7 de E4
      Dado que u1 (sin bono) desbloqueó P-002 a las 09:10, reporta `PINCHAZO` a las 09:15 con "Rueda pinchada"
      Cuando a las 09:20 (minutos = 10) u1 devuelve en ST-05
      Entonces `importeCent` = 0 (sin la tarifa de 200 c de E3) y `recargoCent` = 0

    Escenario: CA3 Si lo reporta otro usuario el viaje se cobra   # Cubre R7 de E4
      Dado que u1 tiene B-006 EN_USO desde las 09:10 y u2 reporta `FRENOS` sobre B-006
      Cuando a las 09:50 (minutos = 40) u1 devuelve en ST-05
      Entonces `importeCent` = 50 (tarifa normal de E3) y B-006 queda `AVERIADO`

    Escenario: CA4 Si el titular reporta una incidencia leve el viaje se cobra   # Cubre R7 de E4
      Dado que u1 (sin bono) desbloqueó P-002 a las 09:10 y reporta `LUCES` con "Luz delantera apagada"
      Cuando a las 09:20 (minutos = 10) u1 devuelve en ST-05
      Entonces `importeCent` = 200

    Escenario: CA5 Sin recargo aunque el viaje supere 4 h   # Cubre R7 de E4
      Dado que u1 desbloqueó B-006 a las 09:10 y reporta `FRENOS` a las 09:20
      Cuando a las 13:30 (minutos = 260, `excedido`) u1 devuelve en ST-05
      Entonces `importeCent` = 0 y `recargoCent` = 0

    Escenario: CA6 Reportar tras devolver no cambia lo ya cobrado   # Cubre R7 de E4
      Dado que u1 devolvió B-001 tras 40 minutos con `importeCent` = 50 y el préstamo está FINALIZADO
      Cuando u1 reporta `FRENOS` sobre B-001
      Entonces el préstamo conserva `importeCent` = 50

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-46, US-47; E2 R10 (US-20) y E2 R12 (`excedido`, US-23); E3 R1 a R4 (importes, US-31 a US-35). R7 modifica el cálculo de E3. E3 US-34 (tope) queda pendiente de D-1 (¿cuenta el viaje no cobrado para el tope diario?). Revisar E2 US-16 (qué cuenta como «en curso»).

---

## [US-49] Consultar la cola de incidencias del operario (API)
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como OPERARIO quiero ver la cola de incidencias, con las graves primero, para saber qué arreglar antes.

**Criterios de aceptación**

    Escenario: CA1 Un USUARIO no ve la cola (caso Permisos)   # Cubre R8 de E4
      Dado los datos semilla
      Cuando u1 hace GET /api/incidencias
      Entonces la respuesta es 409 con code `ROL_NO_AUTORIZADO`

    Escenario: CA2 Un GESTOR tampoco ve la cola   # Cubre R8 de E4
      Dado los datos semilla
      Cuando u5 hace GET /api/incidencias?estado=ABIERTA
      Entonces la respuesta es 409 con code `ROL_NO_AUTORIZADO`

    Escenario: CA3 El OPERARIO filtra por estado   # Cubre R8 de E4
      Dado los datos semilla (incidencia de B-060 `ABIERTA`)
      Cuando u4 hace GET /api/incidencias?estado=ABIERTA
      Entonces la respuesta es 200 con 1 incidencia: B-060, `FRENOS`, `GRAVE`, "Freno trasero sin respuesta"
      # Con estado=EN_REPARACION la lista es vacía

    Escenario: CA4 Las graves van primero aunque sean más recientes   # Cubre R10 de E4
      Dado que u1 reportó `LUCES` sobre B-004 a las 09:10 y u1 reportó `PINCHAZO` sobre B-003 a las 09:30
      Cuando u4 hace GET /api/incidencias?estado=ABIERTA
      Entonces el orden es B-060 (`GRAVE`, 29-nov), B-003 (`GRAVE`, 09:30), B-004 (`LEVE`, 09:10)

    Escenario: CA5 A igual gravedad, la más antigua primero   # Cubre R10 de E4
      Dado que u1 reportó `LUCES` sobre B-004 a las 09:10 y `CADENA` sobre B-005 a las 09:20
      Cuando u4 hace GET /api/incidencias?estado=ABIERTA
      Entonces B-060 va primero y después B-004 (09:10) antes que B-005 (09:20)

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-41; semilla de B-060 (datos semilla). Parámetro `estado` ausente o inválido y forma del cuerpo: ver D-4 y D-9.

---

## [US-50] Cambiar el estado de una incidencia (ciclo de vida)
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como OPERARIO quiero pasar una incidencia de `ABIERTA` a `EN_REPARACION` y a `RESUELTA` para reflejar el trabajo hecho.

**Criterios de aceptación**

    Escenario: CA1 Tomar una incidencia   # Cubre R9 de E4
      Dado los datos semilla (incidencia de B-060 `ABIERTA`)
      Cuando u4 cambia la incidencia de B-060 a `EN_REPARACION`
      Entonces la respuesta es de éxito y la incidencia queda `EN_REPARACION`

    Escenario: CA2 Resolver una incidencia en reparación   # Cubre R9 de E4
      Dado que u4 pasó la incidencia de B-060 a `EN_REPARACION` a las 09:10
      Cuando a las 09:40 u4 la cambia a `RESUELTA`
      Entonces la incidencia queda `RESUELTA` con `resueltaEn` = 09:40

    Escenario: CA3 Salto de ABIERTA a RESUELTA (caso Salto)   # Cubre R9 de E4
      Dado los datos semilla (incidencia de B-060 `ABIERTA`)
      Cuando u4 cambia la incidencia de B-060 a `RESUELTA`
      Entonces la respuesta es 409 con code `TRANSICION_INVALIDA`
      Y la incidencia sigue `ABIERTA`

    Escenario: CA4 Vuelta atrás de EN_REPARACION a ABIERTA   # Cubre R9 de E4
      Dado que la incidencia de B-060 está `EN_REPARACION`
      Cuando u4 la cambia a `ABIERTA`
      Entonces la respuesta es 409 con code `TRANSICION_INVALIDA`

    Escenario: CA5 Una incidencia RESUELTA no se reabre   # Cubre R9 de E4
      Dado que la incidencia de B-060 está `RESUELTA`
      Cuando u4 la cambia a `EN_REPARACION`
      Entonces la respuesta es 409 con code `TRANSICION_INVALIDA`

    Escenario: CA6 Solo el OPERARIO cambia el estado   # Cubre R8 de E4
      Dado los datos semilla (incidencia de B-060 `ABIERTA`)
      Cuando u1 (USUARIO) intenta cambiarla a `EN_REPARACION`
      Entonces la respuesta es 409 con code `ROL_NO_AUTORIZADO`
      Y la incidencia sigue `ABIERTA`
      # Con u5 (GESTOR) el resultado es el mismo

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-49. Ruta y cuerpo del cambio no especificados: ver D-4. Orden entre `ROL_NO_AUTORIZADO` y `TRANSICION_INVALIDA` cuando coinciden: ver D-5. Mismo estado a mismo estado: ver D-10.

---

## [US-51] Devolver el vehículo a `DISPONIBLE` al resolver
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como OPERARIO quiero que al resolver la última avería grave el vehículo vuelva a estar disponible para que se pueda usar de nuevo sin pasos extra.

**Criterios de aceptación**

    Escenario: CA1 Resolver la avería de B-060 (caso Resolver)   # Cubre R11 de E4
      Dado los datos semilla (B-060 `AVERIADO` en ST-08 con su incidencia `FRENOS` `ABIERTA`)
      Cuando u4 la pasa a `EN_REPARACION` y luego a `RESUELTA`
      Entonces B-060 vuelve a `DISPONIBLE` en ST-08

    Escenario: CA2 En reparación el vehículo sigue AVERIADO   # Cubre R11 de E4
      Dado los datos semilla
      Cuando u4 pasa la incidencia de B-060 a `EN_REPARACION`
      Entonces B-060 sigue `AVERIADO`

    Escenario: CA3 Quedan otras incidencias graves sin resolver   # Cubre R11 de E4
      Dado que B-003 está `AVERIADO` con dos incidencias `GRAVE` sin resolver (`PINCHAZO` de u1 y `FRENOS` de u2)
      Cuando u4 resuelve la de `PINCHAZO`
      Entonces B-003 sigue `AVERIADO`
      # Al resolver también la de `FRENOS`, B-003 pasa a `DISPONIBLE` en su estación

    Escenario: CA4 Quedan solo incidencias leves   # Cubre R11 de E4
      Dado que B-003 está `AVERIADO` con una incidencia `GRAVE` y una `LEVE` (`LUCES`) sin resolver
      Cuando u4 resuelve la `GRAVE`
      Entonces B-003 pasa a `DISPONIBLE` aunque la `LEVE` siga abierta

    Escenario: CA5 Resolver una leve no cambia el estado   # Cubre R11 de E4
      Dado que B-004 está `DISPONIBLE` con una incidencia `LEVE` (`LUCES`) en `EN_REPARACION`
      Cuando u4 la resuelve
      Entonces B-004 sigue `DISPONIBLE`

    Escenario: CA6 El vehículo resuelto vuelve a poder desbloquearse   # Cubre R11 de E4 (E2 R2)
      Dado que B-060 volvió a `DISPONIBLE` tras el CA1
      Cuando u2 hace POST /api/vehiculos/B-060/desbloquear
      Entonces la respuesta es 201

**Prioridad:** alta · **Estimación:** M
**Dependencias:** US-50, US-46; E2 R2 (CA6). Semilla de B-060: ver D-2. Vehículo `EN_USO` o `RESERVADO` al resolver: ver D-8.

---

## [US-52] Recargar la batería al resolver una incidencia `BATERIA`
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como OPERARIO quiero que al resolver una incidencia de batería el patinete quede al 100 % para que vuelva a poder reservarse.

**Criterios de aceptación**

    Escenario: CA1 Resolver `BATERIA` pone la batería al 100 %   # Cubre R11 de E4
      Dado que P-018 tiene batería 19 % y una incidencia `BATERIA` en `EN_REPARACION`
      Cuando u4 la cambia a `RESUELTA`
      Entonces la batería de P-018 es 100 %

    Escenario: CA2 El patinete recargado se puede desbloquear   # Cubre R11 de E4 (E2 R5)
      Dado que la batería de P-018 es 100 % tras resolver su incidencia `BATERIA`
      Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
      Entonces la respuesta es 201 y no `BATERIA_INSUFICIENTE`

    Escenario: CA3 Pasar a EN_REPARACION no recarga   # Cubre R11 de E4
      Dado que P-018 tiene batería 19 % y una incidencia `BATERIA` `ABIERTA`
      Cuando u4 la cambia a `EN_REPARACION`
      Entonces la batería de P-018 sigue en 19 %

    Escenario: CA4 Resolver otro tipo no toca la batería   # Cubre R11 de E4
      Dado que P-017 tiene batería 20 % y una incidencia `CADENA` en `EN_REPARACION`
      Cuando u4 la resuelve
      Entonces la batería de P-017 sigue en 20 %

**Prioridad:** media · **Estimación:** S
**Dependencias:** US-50, US-51; E2 R5 (batería mínima, US-17) y E1 (batería de patinetes).

---

## [US-53] Panel (API): acceso del gestor y disponibilidad de flota
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como GESTOR quiero consultar la disponibilidad de la flota para ver de un vistazo qué parte de los vehículos operativos se puede coger.

**Criterios de aceptación**

    Escenario: CA1 Un USUARIO no accede al panel   # Cubre Panel (permisos) de E4
      Dado los datos semilla
      Cuando u1 hace GET /api/panel
      Entonces la respuesta es 409 con code `ROL_NO_AUTORIZADO`

    Escenario: CA2 Un OPERARIO tampoco   # Cubre Panel (permisos) de E4
      Dado los datos semilla
      Cuando u4 hace GET /api/panel
      Entonces la respuesta es 409 con code `ROL_NO_AUTORIZADO`

    Escenario: CA3 Panel semilla: disponibilidad 100,0 % (caso Panel semilla)   # Cubre Panel (disponibilidad) de E4
      Dado los datos semilla (80 vehículos, B-060 `AVERIADO`, 79 `DISPONIBLE`)
      Cuando u5 hace GET /api/panel
      Entonces la disponibilidad es 100,0 % (79 de 79)

    Escenario: CA4 Panel con viaje: disponibilidad 98,7 % (caso Panel con viaje)   # Cubre Panel (disponibilidad) de E4
      Dado que u1 desbloquea B-001 y queda `EN_USO`
      Cuando u5 hace GET /api/panel
      Entonces la disponibilidad es 98,7 % (78 de 79)

    Escenario: CA5 Los AVERIADOS salen del denominador   # Cubre Panel (disponibilidad) de E4
      Dado que B-003 pasa a `AVERIADO` además de B-060
      Cuando u5 hace GET /api/panel
      Entonces la disponibilidad es 100,0 % (78 de 78)

    Escenario: CA6 Reservado cuenta como no disponible   # Cubre Panel (disponibilidad) de E4
      Dado que u1 reserva B-002 (queda RESERVADO) y no hay otros cambios
      Cuando u5 hace GET /api/panel
      Entonces la disponibilidad es 98,7 % (78 de 79)

**Prioridad:** media · **Estimación:** M
**Dependencias:** US-46 (CA5); E1 (flota); E2 (estados y reserva). Formato del número y denominador 0: ver D-9.

---

## [US-54] Panel (API): viajes de hoy e ingresos de hoy
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como GESTOR quiero ver cuántos viajes se han hecho hoy y cuánto se ha ingresado para seguir la actividad del día.

**Criterios de aceptación**

    Escenario: CA1 Panel semilla sin actividad   # Cubre Panel (viajes, ingresos) de E4
      Dado los datos semilla
      Cuando u5 hace GET /api/panel
      Entonces viajes de hoy = 0 e ingresos de hoy = 0,00 €

    Escenario: CA2 Un viaje en curso cuenta como viaje de hoy (caso Panel con viaje)   # Cubre Panel (viajes) de E4
      Dado que u1 desbloquea B-001 a las 09:10 del 1-dic-2026
      Cuando u5 hace GET /api/panel
      Entonces viajes de hoy = 1 e ingresos de hoy = 0,00 € (el préstamo está `EN_CURSO`)

    Escenario: CA3 Un viaje iniciado ayer no cuenta como viaje de hoy   # Cubre Panel (viajes) de E4
      Dado que u1 desbloqueó B-001 el 30-nov a las 23:50 y lo devuelve el 1-dic a las 00:30
      Cuando u5 hace GET /api/panel el 1-dic a las 09:10
      Entonces viajes de hoy = 0

    Escenario: CA4 Ingresos de un préstamo finalizado   # Cubre Panel (ingresos) de E4
      Dado que u1 (sin bono) devolvió hoy un PATINETE con minutos = 10 (`importeCent` = 200)
      Cuando u5 hace GET /api/panel
      Entonces ingresos de hoy = 2,00 €

    Escenario: CA5 Los ingresos suman importe y recargo   # Cubre Panel (ingresos) de E4
      Dado que u1 devolvió hoy una BICI de 4 h 20 min (`importeCent` = 600, `recargoCent` = 500)
      Y u2 (BONO_PLUS) devolvió hoy un PATINETE con minutos = 10 (`importeCent` = 100)
      Cuando u5 hace GET /api/panel
      Entonces ingresos de hoy = 12,00 € (1100 + 100 céntimos)

    Escenario: CA6 Un viaje no cobrado suma 0   # Cubre Panel (ingresos) de E4 y R7
      Dado que u1 devolvió hoy B-006 tras reportar `FRENOS` en marcha (`importeCent` = 0, `recargoCent` = 0)
      Cuando u5 hace GET /api/panel
      Entonces ingresos de hoy = 0,00 € y viajes de hoy = 1

**Prioridad:** media · **Estimación:** M
**Dependencias:** E2 R10 (`inicio`, `fin`, devolución); E3 R1 a R4 (calcula `importeCent` y `recargoCent`, los importes del panel salen de E3); US-48 (CA6). Un viaje iniciado ayer y finalizado hoy cuenta en ingresos de hoy (por `fin`), pero esa combinación no tiene ejemplo en la épica: ver D-9.

---

## [US-55] Panel (API): incidencias abiertas con desglose
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como GESTOR quiero ver cuántas incidencias siguen sin resolver, separadas por gravedad, para saber la carga de mantenimiento.

**Criterios de aceptación**

    Escenario: CA1 Panel semilla: 1 abierta, 1 grave   # Cubre Panel (incidencias abiertas) de E4
      Dado los datos semilla (incidencia `GRAVE` `ABIERTA` de B-060)
      Cuando u5 hace GET /api/panel
      Entonces incidencias abiertas = 1 con desglose 1 `GRAVE` y 0 `LEVE`

    Escenario: CA2 Se suman graves y leves   # Cubre Panel (incidencias abiertas) de E4
      Dado que u1 reportó `LUCES` sobre B-004 (`LEVE`, `ABIERTA`) además de la semilla
      Cuando u5 hace GET /api/panel
      Entonces incidencias abiertas = 2 con desglose 1 `GRAVE` y 1 `LEVE`

    Escenario: CA3 EN_REPARACION también cuenta como abierta   # Cubre Panel (incidencias abiertas) de E4
      Dado que u4 pasó la incidencia de B-060 a `EN_REPARACION`
      Cuando u5 hace GET /api/panel
      Entonces incidencias abiertas = 1 con 1 `GRAVE`

    Escenario: CA4 Las RESUELTAS no cuentan   # Cubre Panel (incidencias abiertas) de E4
      Dado que u4 resolvió la incidencia de B-060
      Cuando u5 hace GET /api/panel
      Entonces incidencias abiertas = 0 con 0 `GRAVE` y 0 `LEVE`

**Prioridad:** media · **Estimación:** S
**Dependencias:** US-41, US-50; US-53 (mismo endpoint `GET /api/panel`).

---

## [US-56] Panel (API): top 3 estaciones por salidas en 7 días
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como GESTOR quiero ver las 3 estaciones con más salidas de la última semana para saber dónde hay más demanda.

**Criterios de aceptación**

    Escenario: CA1 Panel semilla: top 3 vacío   # Cubre Panel (top 3 estaciones) de E4
      Dado los datos semilla (ningún préstamo)
      Cuando u5 hace GET /api/panel
      Entonces el top 3 está vacío

    Escenario: CA2 Una salida cuenta en su estación de origen   # Cubre Panel (top 3 estaciones) de E4
      Dado que u1 desbloquea B-001 (ST-01 Ágora)
      Cuando u5 hace GET /api/panel
      Entonces el top 3 contiene ST-01 con 1 salida

    Escenario: CA3 Orden por número de salidas y máximo 3   # Cubre Panel (top 3 estaciones) de E4
      Dado que hay 4 salidas desde ST-01, 3 desde ST-06, 2 desde ST-03 y 1 desde ST-05 en los últimos 7 días
      Cuando u5 hace GET /api/panel
      Entonces el top 3 es ST-01 (4), ST-06 (3), ST-03 (2) y ST-05 queda fuera

    Escenario: CA4 Una salida de hace más de 7 días no cuenta   # Cubre Panel (top 3 estaciones) de E4
      Dado que hay una salida desde ST-02 del 20-nov-2026 y ninguna más
      Cuando u5 hace GET /api/panel el 1-dic-2026
      Entonces el top 3 está vacío

    Escenario: CA5 Cuentan las salidas ya devueltas y las en curso   # Cubre Panel (top 3 estaciones) de E4
      Dado que u1 desbloqueó B-001 en ST-01 y lo devolvió en ST-05, y u2 tiene un préstamo EN_CURSO desde ST-01
      Cuando u5 hace GET /api/panel
      Entonces el top 3 contiene ST-01 con 2 salidas

**Prioridad:** baja · **Estimación:** M
**Dependencias:** E2 R10 (`estacionOrigenId` del préstamo); E1 (nombre de estación). Los préstamos de test se crean con el reloj simulado. Ventana exacta de 7 días y empates: ver D-9.

---

## [US-57] Pantalla de reporte de incidencia
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como USUARIO quiero un formulario en castellano para reportar un problema de un vehículo y entender por qué se rechaza si falla.

**Criterios de aceptación**

    Escenario: CA1 Formulario con tipo y descripción   # Cubre tabla Tipo/Gravedad de E4
      Dado que u1 abre el reporte de B-004
      Entonces ve un selector con los tipos `FRENOS`, `PINCHAZO`, `BATERIA`, `LUCES`, `CADENA` y `OTRO` (con label) y un campo de descripción (con label)

    Escenario: CA2 Reporte correcto   # Cubre tabla Tipo/Gravedad de E4
      Dado que u1 elige `LUCES` y escribe "Luz trasera no enciende"
      Cuando pulsa el botón de enviar
      Entonces ve una confirmación en castellano de que la incidencia se ha registrado

    Escenario: CA3 Aviso de descripción inválida   # Cubre R1 de E4
      Dado que u1 escribe "mal" y elige `OTRO`
      Cuando pulsa el botón de enviar
      Entonces la pantalla muestra el aviso asociado a `DESCRIPCION_INVALIDA` en castellano

    Escenario: CA4 Aviso de tipo no aplicable   # Cubre R2 de E4
      Dado que u1 reporta `BATERIA` sobre B-005 (una bici)
      Cuando pulsa el botón de enviar
      Entonces la pantalla muestra el aviso asociado a `TIPO_NO_APLICABLE` en castellano

    Escenario: CA5 Avisos de duplicada y de límite   # Cubre R3 y R4 de E4
      Dado que u1 ya reportó `LUCES` sobre B-004 sin resolver
      Cuando repite `LUCES` sobre B-004
      Entonces la pantalla muestra el aviso asociado a `INCIDENCIA_DUPLICADA` en castellano
      # Con 5 incidencias ya reportadas hoy, el aviso es el de `LIMITE_INCIDENCIAS`

**Prioridad:** media · **Estimación:** M
**Dependencias:** US-41 a US-45 (contrato del backend en `docs/trabajo/contrato-E4.md`, cuando exista). Interfaz responsive y accesible (labels y contraste, E0). Desde dónde se llega al formulario: ver D-11.

---

## [US-58] Pantalla de cola del operario
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como OPERARIO quiero ver la cola de incidencias ordenada y cambiar su estado desde la pantalla para atender primero lo grave.

**Criterios de aceptación**

    Escenario: CA1 Cola ordenada con acciones   # Cubre R10 de E4
      Dado que u4 abre la cola con la semilla y `LUCES` de u1 sobre B-004 ("Luz trasera no enciende") `ABIERTA`
      Entonces ve primero la fila `GRAVE` B-060 Frenos "Freno trasero sin respuesta" `ABIERTA` con botón «Tomar»
      Y después la fila `LEVE` B-004 Luces "Luz trasera no enciende" `ABIERTA` con botón «Tomar»

    Escenario: CA2 Tomar una incidencia   # Cubre R9 de E4
      Dado que u4 ve la fila de B-060 `ABIERTA`
      Cuando pulsa «Tomar»
      Entonces la fila pasa a `EN_REPARACION`

    Escenario: CA3 Resolver una incidencia en reparación   # Cubre R9 y R11 de E4
      Dado que la fila de B-060 está `EN_REPARACION`
      Cuando u4 pulsa la acción de resolver
      Entonces la fila pasa a `RESUELTA`
      Y B-060 aparece `DISPONIBLE`

    Escenario: CA4 Aviso de transición inválida   # Cubre R9 de E4
      Dado que otro operario resolvió la incidencia de B-060 mientras u4 tenía la pantalla abierta
      Cuando u4 pulsa «Tomar» sobre esa fila
      Entonces la pantalla muestra el aviso asociado a `TRANSICION_INVALIDA` en castellano

    Escenario: CA5 Aviso de rol no autorizado   # Cubre R8 de E4
      Dado que el usuario de demo es u1 (USUARIO)
      Cuando abre la cola
      Entonces la pantalla muestra el aviso asociado a `ROL_NO_AUTORIZADO` en castellano y ninguna incidencia

**Prioridad:** media · **Estimación:** M
**Dependencias:** US-49, US-50, US-51. Texto del botón de resolver: ver D-11 (el wireframe solo muestra «Tomar»). Interfaz responsive y accesible (E0).

---

## [US-59] Pantalla del panel de flota
Parte de la épica E4 · fichero: docs/epicas/E4.md

**Historia:** Como GESTOR quiero ver el panel con los indicadores de hoy para conocer el estado de la flota de un vistazo.

**Criterios de aceptación**

    Escenario: CA1 Panel semilla   # Cubre Panel (todos los KPI) de E4
      Dado los datos semilla
      Cuando u5 abre el panel
      Entonces ve «Disponibilidad 100,0 %», «Viajes hoy 0», «Ingresos 0,00 €» e «Incidencias 1 (1 grave)»
      Y el top de salidas (7 d) vacío

    Escenario: CA2 Panel con viaje   # Cubre Panel (disponibilidad, viajes) de E4
      Dado que u1 desbloquea B-001
      Cuando u5 abre el panel
      Entonces ve «Disponibilidad 98,7 %» y «Viajes hoy 1»

    Escenario: CA3 Top de salidas con nombres   # Cubre Panel (top 3 estaciones) de E4
      Dado que ST-01 tiene 4 salidas, ST-06 3 y ST-03 2 en los últimos 7 días
      Cuando u5 abre el panel
      Entonces ve «ST-01 Ágora · ST-06 Deportes · ST-03 ETSINF» en ese orden

    Escenario: CA4 Importes en euros con coma   # Cubre Panel (ingresos) de E4
      Dado que los ingresos de hoy son 1100 céntimos
      Cuando u5 abre el panel
      Entonces ve «Ingresos 11,00 €»

    Escenario: CA5 Aviso de rol no autorizado   # Cubre Panel (permisos) de E4
      Dado que el usuario de demo es u1 (USUARIO)
      Cuando abre el panel
      Entonces la pantalla muestra el aviso asociado a `ROL_NO_AUTORIZADO` en castellano

**Prioridad:** baja · **Estimación:** M
**Dependencias:** US-53 a US-56. Si el panel incluye la cola del operario (wireframe), esa parte es US-58. Gráficas de más de 7 días: fuera de alcance.

---

## Trazabilidad: regla de la épica → historia → criterio

| Regla / KPI | Código de error | Historia | Criterios |
|---|---|---|---|
| Tabla tipo → gravedad | — | US-41, US-57 | US-41 CA1-CA4; US-57 CA1-CA2 |
| R1 descripción 5 a 200 | `DESCRIPCION_INVALIDA` (422) | US-42, US-57 | US-42 CA1-CA5; US-57 CA3 |
| R2 `BATERIA` solo en patinete | `TIPO_NO_APLICABLE` (422) | US-43, US-57 | US-43 CA1-CA3; US-57 CA4 |
| R3 no duplicar sin resolver | `INCIDENCIA_DUPLICADA` (409) | US-44, US-57 | US-44 CA1-CA6; US-57 CA5 |
| R4 máximo 5 por usuario y día | `LIMITE_INCIDENCIAS` (409) | US-45, US-57 | US-45 CA1-CA5; US-57 CA5 |
| R5 grave pone `AVERIADO`; reserva anulada; EN_USO queda `AVERIADO` al devolver | — | US-46, US-47 | US-46 CA1-CA2; US-47 CA1, CA2, CA4 |
| R6 leve no cambia el estado | — | US-46, US-47 | US-46 CA4-CA5; US-47 CA3 |
| R7 viaje no cobrado; `AVERIADO` no se reserva ni desbloquea | — | US-48, US-46 | US-48 CA1-CA6; US-46 CA3 |
| R8 solo el OPERARIO | `ROL_NO_AUTORIZADO` (409) | US-49, US-50, US-58 | US-49 CA1-CA3; US-50 CA6; US-58 CA5 |
| R9 ciclo de vida | `TRANSICION_INVALIDA` (409) | US-50, US-58 | US-50 CA1-CA5; US-58 CA2-CA4 |
| R10 orden de la cola | — | US-49, US-58 | US-49 CA4-CA5; US-58 CA1 |
| R11 vuelta a `DISPONIBLE` y batería 100 % | — | US-51, US-52, US-58 | US-51 CA1-CA6; US-52 CA1-CA4; US-58 CA3 |
| Panel: permisos | `ROL_NO_AUTORIZADO` (409) | US-53, US-59 | US-53 CA1-CA2; US-59 CA5 |
| KPI Disponibilidad de flota | — | US-53, US-59 | US-53 CA3-CA6; US-59 CA1-CA2 |
| KPI Viajes de hoy | — | US-54, US-59 | US-54 CA1-CA3, CA6; US-59 CA1-CA2 |
| KPI Ingresos de hoy | — | US-54, US-59 | US-54 CA1, CA4-CA6; US-59 CA1, CA4 |
| KPI Incidencias abiertas (desglose) | — | US-55, US-59 | US-55 CA1-CA4; US-59 CA1 |
| KPI Top 3 estaciones | — | US-56, US-59 | US-56 CA1-CA5; US-59 CA3 |

Cobertura de la tabla de ejemplos de la épica: Grave (US-46 CA1), Leve (US-46 CA4), Corta (US-42 CA1), Batería en bici (US-43 CA1), Duplicada (US-44 CA1), En marcha (US-48 CA1), Permisos (US-49 CA1), Salto (US-50 CA3), Resolver (US-51 CA1), Panel semilla (US-53 CA3, US-54 CA1, US-55 CA1, US-56 CA1, US-59 CA1), Panel con viaje (US-53 CA4, US-54 CA2, US-59 CA2).

## Dudas

Nada de lo siguiente está en la épica; no se ha inventado y debe decidirlo una persona. Todas se apuntan para los coaches.

- **D-1 (R7, E3 R3) · ¿El viaje no cobrado cuenta para el tope diario de E3?** Es la pregunta abierta de `decisiones.md` y de E2 PA-10. Con `importeCent = 0` aportaría 0 al total del día, pero la épica no dice si el viaje «cuenta» para algo más (p. ej. un contador de viajes). Esta versión asume que no suma nada al tope porque lo cobrado es 0; afecta a E3 US-34. Falta confirmarlo.
- **D-2 (semilla de B-060).** (a) B-060 ya es `AVERIADO` en E1 y la incidencia semilla `FRENOS` `GRAVE` `ABIERTA` (u2, 29-nov-2026) está en el seed: US-51 CA1 asume que al resolverla B-060 pasa a `DISPONIBLE` en ST-08 (ejemplo «Resolver»). No se aclara qué pasaría si B-060 estuviera `AVERIADO` sin incidencia grave abierta. (b) ¿La incidencia semilla cuenta para R3 (u2 repitiendo `FRENOS` sobre B-060 recibiría `INCIDENCIA_DUPLICADA`)? (c) Su fecha 29-nov no cuenta para R4 de hoy (US-45 CA5 lo asume). (d) Los tests que modifican B-060 necesitan reiniciar el seed entre casos (el estado semilla debe ser repetible).
- **D-3 (R5) · Estado de la reserva anulada.** E2 define los estados `ACTIVA`, `CONSUMIDA` y `CADUCADA`; «se anula» no existe. ¿Nuevo estado `ANULADA` o se reutiliza otro? US-46 CA2 solo exige que deje de estar `ACTIVA`. Tampoco se dice si hay aviso al titular de la reserva.
- **D-4 · Ruta, cuerpo y HTTP de éxito no especificados.** Falta la ruta y el cuerpo del cambio de estado de una incidencia (US-50; propuesta orientativa sin decidir: `PATCH /api/incidencias/:id` con `{ estado }`), el cuerpo del 201 de reportar y del 200 de la cola y del panel (campos y nombres), y el HTTP de éxito del cambio de estado. Se pide también qué devuelve `GET /api/incidencias` sin `?estado` y con un valor inválido (¿422 `VALIDACION`?).
- **D-5 · Orden de validación.** La épica no fija el orden entre R1, R2, R3 y R4 (hay mezcla de 422 y 409) ni entre `ROL_NO_AUTORIZADO` y `TRANSICION_INVALIDA`. Por eso no hay escenario de dos fallos simultáneos; si se confirma el orden de la tabla (R1, R2, R3, R4) se añadirá una historia de orden como en E2 US-19.
- **D-6 (R1).** ¿Una descripción de solo espacios cuenta como válida? ¿Se recorta (trim) antes de contar caracteres?
- **D-7 (R4).** ¿Los intentos rechazados (`DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE`, `INCIDENCIA_DUPLICADA`) cuentan para el límite de 5? Esta versión solo cuenta incidencias creadas. El día natural se interpreta en `Europe/Madrid`.
- **D-8 (R5, R11).** (a) Si el vehículo `EN_USO` con grave se resuelve antes de devolverlo, ¿al devolver queda `DISPONIBLE`? (b) ¿Qué ocurre con R11 si el vehículo está `RESERVADO` o `EN_USO`? (c) Un `AVERIADO` devuelto ocupa dock en la estación (E1 R2); no se aclara si cuenta como dock ocupado. (d) ¿Reporta grave sobre `EN_USO` cualquier usuario o solo el titular? (la épica solo trata el caso del titular en R7).
- **D-9 (Panel).** Formato de la disponibilidad en la API (98,7 como número 98.7 o texto), denominador 0 (todos averiados), ventana exacta de «últimos 7 días» (¿incluye el día natural de hoy?), desempate del top 3 y contenido de cada entrada (id, nombre, salidas); si un viaje iniciado ayer y finalizado hoy suma en ingresos (la fórmula dice por `fin`: sí) pero no en viajes de hoy (US-54 CA3).
- **D-10 (R9).** ¿Cambiar a un estado igual al actual (`ABIERTA` a `ABIERTA`) es `TRANSICION_INVALIDA`? Se asume que sí, pero no hay escenario.
- **D-11 (web).** ¿Desde dónde se llega al formulario de reporte (ficha del vehículo de E2 US-25)? ¿Qué texto tiene la acción de resolver? El wireframe solo muestra «Tomar». ¿Incluye el panel la cola del operario (wireframe)? Se asume pantallas separadas por rol.
- **D-12 (roles).** La épica solo dice que el `USUARIO` reporta. ¿Pueden `OPERARIO` y `GESTOR` reportar incidencias? No se ha escrito ningún criterio sobre ello.
- **D-13 (E2).** E2 US-16 (R4, un préstamo activo) no cambia con R7, pero E4 R5/R7 modifican la devolución de E2 y el importe de E3; hay que revisar E2 US-20 y E3 US-31 a US-35 al planificar.

Fuera de alcance (no incluido): fotos adjuntas, mantenimiento preventivo por kilómetros, repuestos y gráficas históricas de más de 7 días.

## Resumen

**Historias:** 19 (US-41 a US-59): 8 de reporte y estado del vehículo (US-41 a US-48), 4 de atención (US-49 a US-52), 4 de panel (US-53 a US-56) y 3 de interfaz web (US-57 a US-59).

**Reglas sin cubrir:** ninguna (R1 a R11 y los 5 KPI del panel tienen criterio). Ninguna historia está BLOQUEADA.
