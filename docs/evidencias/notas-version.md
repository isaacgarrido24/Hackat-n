# Notas de versión

## base-comun (commit 17f9072)
- Andamiaje del monorepo (API Express + SQLite y web Vite React), factoría `createApp({db, now})` con reloj inyectable, formato de errores `{code, message}` y esquema E0–E4 (7 tablas, importes en céntimos) con semilla repetible (5 usuarios, 9 estaciones, 80 vehículos, 2 bonos, 2 préstamos excedidos y 1 incidencia).
- Verificado: build, dev y 27 tests de API en verde según la revisión; seed ejecutado dos veces con la misma salida. Sin issue (sin `Closes`). Pendiente: la web no tiene tests y la confirmación de `.claude/memory/decisiones.md` la debe revisar una persona.

## US-37 contratar bono (issue #39, commit a0cb3b5)
- `POST /api/usuarios/:id/bonos` crea un bono de 30 días con `{ tipo: BASICO|PLUS, desde }` (201, `hasta` = `desde` + 29 días) y rechaza con 409 `NO_ES_TITULAR`, 422 `FECHA_NO_PERMITIDA`, 409 `BONO_YA_ACTIVO` y 422 `VALIDACION` (incluidas las fechas inexistentes o fuera de rango, que antes daban 500).
- Verificado: 15/15 tests de `bonos.test.ts`, 42/42 en API, build OK; revisión 2 APROBADO. LIMITACIÓN CONOCIDA: con `desde` = 9999-12-31 la petición se acepta y `hasta` sale malformado (`+010000-01`); decisión de la persona, no acotada en esta versión.
## US-1 listar estaciones (commit 8cdc938, issue #6)
- `GET /api/estaciones` devuelve las estaciones activas `{id, nombre, capacidad}` ordenadas por nombre con collation es-ES (Ágora y Área entre las A); `activa` no se expone.
- Verificado: 3 tests de US-1 en verde (en rojo en 4d09644) y 30 tests de API en verde; revisión APROBADO con 2 hallazgos bajos pendientes (redacción de la spec `catalogo-estaciones` y falta de test de forma de respuesta).

## US-11 reservar un vehículo durante 10 minutos (commit 8c1c845, issue #16)
- `POST /api/vehiculos/:id/reservar` (cabecera `X-Usuario-Id`) reserva un vehículo DISPONIBLE: 201 con `{ vehiculo, reserva }`, reserva ACTIVA con `expiraEn` = `creadaEn` + 10 min; 409 `VEHICULO_NO_DISPONIBLE`, 404 `NO_ENCONTRADO` y 422 `VALIDACION` sin cabecera; transacción atómica y validación como lista ordenada (solo R2 por ahora).
- Verificado: 5 tests de US-11 en verde (en rojo en 60835ef) y 39 tests de API en verde según la revisión; G3 aceptado con 4 hallazgos bajos (ver `docs/evidencias/pr-us-11-reservar.md`), sin hallazgos altos ni medios.

## US-12 desbloquear un vehículo e iniciar el préstamo (commit e433e06, issue #17)
- `POST /api/vehiculos/:id/desbloquear` (cabecera `X-Usuario-Id`) inicia el préstamo: 201 con `{ vehiculo, prestamo }`, vehículo `EN_USO` y préstamo `EN_CURSO` con código `BC-XXXX` único; si desbloquea su reserva activa, pasa a `CONSUMIDA`. 409 `VEHICULO_NO_DISPONIBLE` (también reserva ajena), 404 `NO_ENCONTRADO` y 422 `VALIDACION` sin cabecera; transacción atómica.
- Verificado: 6 tests de US-12 en verde (en rojo en be51e90) y 9 tests de dominio nuevos; API 69 tests en verde según la revisión; G3 aceptado, revisión APROBADO sin hallazgos altos ni medios. Limitación conocida: una reserva propia ACTIVA ya caducada se consume sin comprobar la hora (R6, fuera de alcance hasta US-18).
## US-31 y US-32 importe de viaje (issues #33 y #34, commits 2e4bc8b y dccab4a)
- US-31 (bici): `calcularImporte` en `apps/api/src/domain/tarifas.ts` devuelve en céntimos 0 hasta 30 min y 50 por cada tramo de 15 min empezado después (31 min = 50, 46 min = 100). Solo dominio: sin endpoint ni cambios en la devolución.
- US-31 verificado: 5 tests en verde (en rojo en 2e4bc8b) y `npm test` 62/62 según la revisión; un `bono` distinto de null lanza error hasta US-33, que no tiene test.
- US-32 (patinete): importe = 50 céntimos + 15 por minuto (10 min = 200, 1 min = 65, 6 min = 140).
- US-32 verificado: 3 tests en verde en el mismo fichero; revisión APROBADO sin hallazgos altos ni medios; G3 aceptado por una persona.

## US-33 aplicar el bono vigente (issue #35, commits 4138aab y a8dbabd)
- `calcularImporte` aplica el bono: BICI con BASICO o PLUS, 60 min gratis y luego 50 por bloque de 15; PATINETE PLUS al 50 % con `.5` hacia arriba. `bonoVigente` compara la fecha de inicio (Europe/Madrid, extremos incluidos). Solo dominio, sin endpoint; ya no lanza error con bono.
- Verificado: 8 tests de US-33 en verde (en rojo en 4138aab), `npm test` 85/85 en apps/api y revisión APROBADO según el informe; G2 aprobado el 2026-12-03, G3 sin registro en ficheros. CA8 (BASICO en bici) es derivado de la spec del change y no figura en historias-E3.

## US-13 horario de servicio (commit 765a8af, issue #18)
- `POST /api/vehiculos/:id/reservar` y `/desbloquear` responden 409 `FUERA_DE_SERVICIO` fuera de [07:00, 22:00) en Europe/Madrid (las 22:00:00 exactas ya están fuera); es la primera regla de ambas listas, antes que `VEHICULO_NO_DISPONIBLE`.
- Verificado: 9 tests de US-13 en verde (en rojo en cdb45cf) y 91 tests de API en verde según la revisión; APROBADO en G3 sin hallazgos altos. Pendiente: falta test de R1 antes que R2 en reservar (hallazgo 1, media) y test de regresión de cambio horario (hallazgo 2).

## US-17 batería mínima en patinetes (implementación d7af500, tests 2a9a732 y 571aeeb, issue #22)
- Un patinete con batería inferior al 20 % (o nula) recibe 409 `BATERIA_INSUFICIENTE` al reservar y al desbloquear, tras R2 (`VEHICULO_NO_DISPONIBLE`); el 20 % exacto es válido y las bicis no tienen límite. Sin cambios en las respuestas 2xx.
- Verificado: 6 tests de US-17 en verde (en rojo en 2a9a732) más 7 unitarios; API 104 tests en verde según la revisión; APROBADO en G3 sin hallazgos altos ni medios. Pendiente: test de R1 antes que R5 (hallazgo 3, baja, para US-19).

## US-16 un préstamo activo por usuario (specs f28c243, tests c393988, implementación c77e25d, issue #21)
- `POST /api/vehiculos/:id/reservar` y `/desbloquear` responden 409 `PRESTAMO_ACTIVO` si el usuario tiene un préstamo EN_CURSO o una reserva ACTIVA sobre otro vehículo (la reserva propia del mismo vehículo no bloquea); la regla va tras R2 y antes de R5. Sin cambios en las respuestas 2xx.
- Verificado: 8 tests de integración (3 fallan en rojo en c393988) y 5 unitarios; API 117/117 en verde según la revisión; APROBADO en G3 sin hallazgos altos. Pendiente: test de R4 antes que R5 al reservar (hallazgo 1, media) y CA5 con la hora 09:10 en vez de 09:15 (hallazgo 3, baja).

## US-34 tope diario de tarifa (issue #36, commits 1d4fd84 y f0f35d2)
- `calcularCargo` limita el importe a lo que falta hasta 6,00 € en el día (tras aplicar el bono), y `pagadoEnDia` suma lo pagado el día de la devolución en Europe/Madrid. Solo dominio, sin endpoint.
- Verificado: 6 tests de US-34 en `tarifas-tope.test.ts` (en rojo en 1d4fd84, en verde en f0f35d2); revisión APROBADO sin hallazgos altos ni medios; G2 aprobado el 2026-12-03. Pendiente: P3 (viaje no cobrado, E4 R7) abierta, afecta al cómputo del tope.

## US-35 recargo por exceso de 4 h (issue #37, commits 1d4fd84 y f0f35d2)
- `calcularCargo` devuelve `recargoCent` = 5,00 € si el préstamo llega marcado `excedido`, y 0 en otro caso; el recargo no cuenta para el tope ni para `pagadoEnDia`. Solo dominio, sin endpoint.
- Verificado: 3 tests de US-35 en `tarifas-tope.test.ts` (en rojo en 1d4fd84, en verde en f0f35d2); revisión APROBADO sin hallazgos altos ni medios; G2 aprobado el 2026-12-03. Limitación conocida: sin test de que `calcularCargo` ignore los minutos (decisión de una persona).

## US-15 usuario bloqueado (specs 95bd6e7, tests b619305, implementación 8bffa19, issue #20)
- `POST /api/vehiculos/:id/reservar` y `/desbloquear` responden 409 `USUARIO_BLOQUEADO` si el puerto `BloqueoUsuarios` (opcional en `createApp`; por defecto nadie bloqueado) dice que el usuario está bloqueado; la regla va tras R2 y antes de R4. Sin cambios en las respuestas 2xx.
- Verificado: 8 tests de integración y 4 unitarios (en rojo en b619305: 5 fallos de aserción y 1 fichero sin cargar); 129/129 en 18 ficheros y build OK según la revisión; APROBADO en G3 sin hallazgos altos. Pendiente para US-19: órdenes R3 frente a R4 al desbloquear, R2 y R5 frente a R3 al reservar, y reloj inyectado al desbloquear (hallazgos 1 a 3, media).

## US-14 vehículos no disponibles (issue #19, commits 963ae9e, 0e4205d y 1c14eaf)
- Reservar o desbloquear un vehículo AVERIADO, EN_USO o RESERVADO por otro (y reservar uno RESERVADO por su propio titular) responde 409 `VEHICULO_NO_DISPONIBLE` sin cambiar estados; desbloquear la reserva propia ACTIVA sigue dando 201. Sin código nuevo: R2 ya existía.
- Verificado: 4 tests de US-14 en verde (ya pasaban en `0e4205d`, sin fase roja real), API 141/141 en verde según la revisión; APROBADO en G3 sin hallazgos altos ni medios. Pendiente: orden entre R2 y R1, R3 a R6 en US-19.

## US-41 reportar una incidencia sobre un vehículo (issue #52, commits af1acc4, 68a9fa6 y 78cf1d6)
- `POST /api/vehiculos/:id/incidencias` con `{ tipo, descripcion }` crea una incidencia ABIERTA con gravedad derivada del tipo (FRENOS y PINCHAZO GRAVE; BATERIA, LUCES, CADENA y OTRO LEVE): 201 con `IN-NNN`; 404 `NO_ENCONTRADO` si el vehículo no existe; 422 `VALIDACION` sin cabecera `X-Usuario-Id` o con tipo desconocido. Reportar no cambia el estado del vehículo (R5 a R7 llegan en US-46 a US-48).
- Verificado: 19 tests de US-41 en la revisión (9 de dominio y 10 de rutas; 9 de rutas en rojo en `68a9fa6` y CA4 ya pasaba); API 160/160 en 21 ficheros y build OK según la revisión APROBADO; G3 aceptado por una persona. Sin fallos de tests tras el commit en rojo. Pendiente: validación de descripción (US-42) y orden de reglas (US-19).

## US-24 marcar préstamos excedidos desde el mantenimiento (issue #29, commits 1bb487d, 2249718 y 10744a3)
- `POST /api/mantenimiento/ejecutar` (sin cuerpo, cabecera `X-Usuario-Id`, sin comprobación de rol) marca `excedido = 1` en los préstamos EN_CURSO con más de 4 h desde el inicio (a las 4 h exactas no); responde 200 `{ marcados: [{ codigo, excesoDesde }] }` con `excesoDesde` = inicio + 4 h en hora de Madrid. Es idempotente y no cambia el estado del préstamo.
- Verificado: 11 tests de US-24 en verde (5 de dominio y 6 de rutas), en rojo en `2249718` (11 fallos según el encargo); API 152/152 en verde según la revisión; APROBADO en G3 sin hallazgos altos ni medios. Pendiente: cobertura de horario de verano y cambio de hora (hallazgo 1, baja).

## US-20 devolver un vehículo (issue #25, commits dc25087, 887db58 y 9cedb9e)
- `POST /api/prestamos/:id/devolver` (cabecera `X-Usuario-Id` y cuerpo `{ estacionId }`) finaliza el préstamo: 200 con `{ vehiculo, prestamo }`, minutos = ceil, vehículo DISPONIBLE en la estación de destino; 404 `NO_ENCONTRADO`, 409 `PRESTAMO_YA_FINALIZADO` (código nuevo, pendiente de confirmar en G2) y 422 `VALIDACION`. Sin titular, estación, batería, exceso ni importe (US-21 a US-23).
- Verificado: CA1 a CA5 en verde (en rojo en `887db58`, 12 fallos según el encargo); API 154/154 en verde en 21 ficheros según la revisión; APROBADO en G3 con 1 hallazgo medio abierto. NO FUSIONAR hasta que US-21 esté lista (hallazgo 3: nada valida titular ni estación hasta entonces).

## US-42 validar la descripción de la incidencia (issue #53, commits d75c503, 1cdf1a9, 80e5e20 y c91c403)
- `POST /api/vehiculos/:id/incidencias` rechaza con 422 `DESCRIPCION_INVALIDA` una descripción ausente, no cadena, de solo espacios o de menos de 5 o más de 200 caracteres tras recortarla (sin crear incidencia); 5 y 200 caracteres exactos dan 201 y se guarda el texto recortado. Se cuentan puntos de código Unicode.
- Verificado: 38 tests de US-42 (34 en rojo en `1cdf1a9`, 4 ya pasaban); `npm test` 198/198 en 23 ficheros según la revisión; APROBADO sin hallazgos altos ni medios; G3 aceptado por una persona. Pendiente: orden de R1 frente a R2 a R4 (US-43 a US-45).

## US-21 validar la devolución (issue #26, commits 7fd4c86, f8a1f2a y 1fcc2a3)
- `POST /api/prestamos/:id/devolver` valida, tras 404 y 409 `PRESTAMO_YA_FINALIZADO`, el titular (409 `NO_ES_TITULAR`), que la estación exista y esté activa (409 `ESTACION_NO_OPERATIVA`) y que tenga dock libre (409 `ESTACION_LLENA`, cuentan DISPONIBLE, RESERVADO y AVERIADO). Ningún error cambia préstamo ni vehículo.
- Verificado: 3 ficheros de tests nuevos (CA1 a CA8 y dominio); 15 fallos en rojo en `f8a1f2a` según el encargo; 213 tests en verde en 29 ficheros y build OK según la revisión; APROBADO en G3 sin hallazgos altos ni medios. Excepción de proceso: test `validadoresDevolver` de US-20 reescrito con confirmación de Bogdan. Depende de US-20: fusionar PR #79 antes.

## E1 API: US-2 a US-4 (issues #7, #8, #9; commits e35a9ef, 5bc09e4, efca11a, 7cd9c20)
- US-2 (#7): `GET /api/estaciones` añade `bicisDisponibles`, `patinetesDisponibles` y `docksLibres` (AVERIADO y RESERVADO ocupan dock, EN_USO no); `GET /api/estaciones/:id` nuevo. Solo lectura.
- Verificado: 5 tests de US-2 (en rojo en 5bc09e4, en verde en efca11a); revisión APROBADO sin hallazgos altos ni medios.
- US-3 (#8): `semaforo` NORMAL, VACIA (sin vehículo DISPONIBLE) o LLENA (docksLibres = 0); LLENA prevalece sobre VACIA.
- Verificado: 5 tests de US-3 (en rojo en 5bc09e4, en verde en efca11a); mismo informe de revisión APROBADO.
- US-4 (#9): `GET /api/estaciones/:id` devuelve la ficha con los vehículos presentes (DISPONIBLE, RESERVADO, AVERIADO) ordenados por id; 404 `NO_ENCONTRADO` si la estación no existe o está inactiva.
- Verificado: 5 tests de US-4 (CA4 y CA5 pasaban ya en rojo por el 404 genérico); mismo informe de revisión APROBADO.

## E1 API: US-5, US-6, US-7 y US-9 (issues #10, #11, #12, #14; commits e35a9ef, 5bc09e4, efca11a, 7cd9c20)
- US-5 (#10): `GET /api/vehiculos` con filtros combinables `tipo`, `estacionId` y `soloDisponibles`; solo vehículos presentes (sin EN_USO) en estaciones activas, ordenados por id.
- Verificado: 6 tests de US-5 (en rojo en 5bc09e4, en verde en efca11a); revisión APROBADO sin hallazgos altos ni medios.
- US-6 (#11): filtro `bateriaMin` (0-100, 422 `VALIDACION` fuera de rango); las bicis no tienen batería y devuelven lista vacía con ese filtro.
- Verificado: 6 tests de US-6 (en rojo en 5bc09e4, en verde en efca11a); mismo informe APROBADO. Hallazgo bajo: `bateriaMin=` vacío se convierte en 0.
- US-7 (#12): `reservable` y `bateriaBaja` en la forma pública del vehículo; patinete con batería < 20 % no reservable.
- Verificado: 4 tests de US-7 (en rojo en 5bc09e4, en verde en efca11a); mismo informe APROBADO. Hallazgo bajo: D12 (`reservable=false` fuera de DISPONIBLE) sin criterio que lo cubra.
- US-9 (#14): los EN_USO no aparecen en la búsqueda; `estacionId` de estación inactiva da 404, y la forma (422) se valida antes que la existencia (D11).
- Verificado: 4 tests de US-9 (CA3 pasaba ya en rojo por el 404 genérico); en verde en efca11a; mismo informe APROBADO.

## US-22 descontar la batería del patinete al devolver (issue #27, commits f57be69, c6794d0, d9ac5f1 y 62263d6)
- `POST /api/prestamos/:id/devolver` descuenta la batería de un patinete: `max(0, bateria - floor(minutos/3))`, con los minutos ya redondeados hacia arriba (3 min gastan 1 punto). La batería nueva se guarda en el mismo UPDATE del vehículo y se devuelve en `vehiculo.bateria`; bicis y batería nula sin cambios.
- Verificado: 5 criterios (CA1 a CA5) con tests en `bateria-devolver.test.ts` y `bateria-viaje.test.ts`; 12 fallos en rojo en `c6794d0` según el encargo; API 265 tests en 33 ficheros y build OK según la revisión; APROBADO en G3 sin hallazgos altos ni medios. Depende de US-20 (#79) y US-21 (#83): fusionar en ese orden.

## US-23 exceso de 4 h al devolver (issue #28, commits a82a8b2, c212e4b y c857fd9)
- `POST /api/prestamos/:id/devolver` marca `excedido` si el préstamo ya venía marcado o si han pasado más de 4 h desde el inicio (a las 4 h exactas no; a las 4 h y 1 s sí). La respuesta 200 da `prestamo.excedido` real y el campo nuevo `prestamo.excesoDesde` (inicio + 4 h en hora de Madrid, o `null`); el nombre del campo es una suposición.
- Verificado: 5 criterios con test (CA1 a CA5) en `devolucion-excedido.test.ts` y `excedido-devolver.test.ts`; 10 fallos en rojo en `c212e4b` según el encargo; API 310 tests en 37 ficheros y APROBADO en G3 según la revisión, sin hallazgos altos ni medios. Pendiente: test de `excesoDesde` en horario de verano (hallazgo 1, baja).

## US-8 pantalla de flota (issue #13, commits 23c35ac, 691c332, a4682cd, 42f5619)
- Pantalla web de estaciones (cifras y semáforo NORMAL, LLENA o VACIA) y vehículos con filtros Tipo, Estación, Batería ≥ y Solo disponibles; batería baja visible y no reservable; selector de usuario de demo que envía `X-Usuario-Id`.
- Verificado: 5 tests de US-8 en `apps/web/test/App.test.tsx` (en rojo en 23c35ac, en verde en 691c332 con vitest 5.1.2); revisión 2 APROBADO tras 1 vuelta; G3 aceptado por una persona. Hallazgo bajo abierto: `package-lock.json` sin auditar línea a línea.

## US-25 ficha del vehículo (issue #30, commits 23c35ac, 691c332, a4682cd, 42f5619)
- Ficha con «Reservar 10 min» y «Desbloquear»; errores en castellano para BATERIA_INSUFICIENTE, FUERA_DE_SERVICIO y RESERVA_CADUCADA; éxito con hora de la reserva («tienes hasta las HH:MM») o código `BC-XXXX` del préstamo.
- Verificado: 4 tests de US-25 en el mismo fichero (9/9 con US-8). El mensaje de éxito no tiene test (hallazgo bajo, revisión 2); G3 aceptado por una persona.

## US-18 caducar reservas y rechazar su desbloqueo (issue #23, commits 4f6343b, 6d83a96 y 6c60f4a)
- `POST /api/mantenimiento/ejecutar` pasa a `CADUCADA` las reservas `ACTIVA` con `expiraEn` ≤ ahora y deja `DISPONIBLE` su vehículo solo si seguía `RESERVADO`; la respuesta añade `caducadas` y conserva `marcados`. Desbloquear con reserva caducada (o `ACTIVA` vencida) responde 409 `RESERVA_CADUCADA` tras la batería: a las 09:19:59 se puede, a las 09:20:00 no.
- Verificado: tests de dominio (13) y de rutas de CA1 a CA6; en rojo en `6d83a96` (19 fallos según el encargo, sin registro en ficheros); API 322 tests en verde según la revisión; APROBADO sin hallazgos altos ni medios; G3 aceptado según el encargo. Límite conocido: R4 sigue contando como activa una reserva vencida hasta que corra el mantenimiento. US-19 (issue #24) depende de esta historia.

## Rediseño Gestalt de la pantalla de flota (US-8 y US-25, issues #13 y #30, change `us-8-25-rediseno`, commits 59ead3e, 659c985, 1375398)
- US-8 (#13): misma pantalla con nueva jerarquía visual: saludo «Hola, {nombre}», select «Usuario» discreto, tarjetas de estación con barra de ocupación y semáforo con icono y texto, y tarjetas de vehículo con barra de batería; filtros en una barra común, rejilla responsive y resaltado breve de la tarjeta tras una acción. Solo presentación: API y mensajes sin cambios.
- Verificado: 4 tests de US-8 en `apps/web/test/Rediseno.test.tsx` (3 en rojo en 59ead3e; «Lista vacía» ya pasaba); revisión APROBADO sin hallazgos altos ni medios; G3 aceptado por una persona («ha mejorado bastante»).
- US-25 (#30): la ficha pasa a panel con botón «Cerrar», «Desbloquear» como acción primaria y «Reservar 10 min» como secundaria; sigue con los mismos mensajes de error y éxito.
- Verificado: 1 test de US-25 `[US-25] Abrir y cerrar la ficha` (en rojo en 59ead3e); web 14/14 y 253 tests totales en verde según la revisión; G3 aceptado por una persona. Pendiente: comprobación visual manual en `npm run dev` no realizada.

## US-43 BATERIA solo sobre patinetes (issue #54, commits b5fcb03, 71cd97b, 0839ba3 y cd74dcd)
- `POST /api/vehiculos/:id/incidencias` responde 422 `TIPO_NO_APLICABLE` si `tipo` es BATERIA y el vehículo no es un patinete (sin crear incidencia), tras R1 y el 404; sobre un patinete BATERIA da 201 y los demás tipos siguen aceptándose en cualquier vehículo.
- Verificado: 4 de los 23 tests nuevos en rojo en `71cd97b` y `npm test` 241/241 en verde según la revisión; `npm run build` sin errores; APROBADO sin hallazgos altos ni medios; G3 aceptado por una persona. Sin pendientes; el orden de R2 frente a R3 y R4 se fija en US-44 y US-45.

## Experiencia por pasos (US-8 #13 y US-25 #30, change `us-8-25-experiencia`, commits c414135, a3fe4b8, 49a3eb3)
- US-8 (#13): portada con titular «Coge una bici o un patinete del campus en tres pasos» y resumen de la flota (59 bicis, 20 patinetes y 8 estaciones en el fixture); la pantalla se organiza en tres pasos plegables (Elige estación, Elige vehículo, Reserva o desbloquea) y «Ver vehículos» en cada estación fija el filtro y abre el paso 2.
- US-8 verificado: 4 escenarios en `apps/web/test/Experiencia.test.tsx` (en rojo en c414135; el fixture se corrigió en 49a3eb3 tras un bloqueo); revisión APROBADO sin hallazgos altos ni medios; G3 aceptado por una persona.
- US-25 (#30): la ficha del vehículo queda dentro del paso 3 «Reserva o desbloquea»; solo capa web, sin cambios de API ni dependencias nuevas.
- US-25 verificado: sin tests nuevos propios; `App.test.tsx` y `Rediseno.test.tsx` sin cambios y en verde según la revisión; G3 aceptado por una persona. El mensaje de éxito de la ficha sigue sin test.
## US-19 orden de las validaciones de reservar y desbloquear (issue #24, rama `us-19-orden-errores`)
- Reservar y desbloquear responden el primer error del orden fijado: FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE y, solo al desbloquear, RESERVA_CADUCADA. Historia de solo verificación: sin código de producción ni endpoints nuevos; depende de US-18 (PR #93).
- Verificado: 6 tests de US-19 en `apps/api/src/routes/orden-errores.test.ts` (nacen en verde, sin fase roja); API 338 tests en verde (40 ficheros) y `npm run build` EXIT=0 según la revisión; APROBADO en G3 sin hallazgos altos ni medios. La web no se probó (falta jsdom).
