ESTADO: APROBADO

# Historias de la épica E3 · Tarifas, bonos y penalizaciones

Fuente: `docs/epicas/E3.md` (contexto: `docs/epicas/E0.md`). Numeración US-31 a US-39 (rango asignado).
Reloj de los ejemplos: martes 1-dic-2026 (Europe/Madrid). u1 sin bono; u2 `BONO_PLUS` 15-nov a 14-dic; u3 `BONO_BASICO` 1 a 30-nov (caducado) con excesos el 2-nov y el 20-nov.
HTTP según `decisiones.md` (Base común CONFIRMADA): 409 para `NO_ES_TITULAR`, `BONO_YA_ACTIVO` y `USUARIO_BLOQUEADO`; 422 para `FECHA_NO_PERMITIDA`. Tipos de bono en la API: `BASICO` | `PLUS` (diccionario de datos de E3). `importeCent` es el importe tras bono y tope.

## Tabla de historias

| US | Título | Reglas | Prioridad | Est. | Estado | Dependencias |
|---|---|---|---|---|---|---|
| US-31 | Calcular el importe de una bici al devolverla | R1 | Alta | S | Lista | E2 R10 (devolución), E2 `minutos` |
| US-32 | Calcular el importe de un patinete al devolverlo | R1 | Alta | S | Lista | E2 R10, US-31 (mismo cálculo) |
| US-33 | Aplicar el bono vigente al inicio del préstamo | R2 | Alta | M | Lista | US-31, US-32, US-37 (alta de bonos), E2 inicio de préstamo |
| US-34 | Limitar lo cobrado por el tope diario | R3 | Alta | M | Lista (ver P3) | US-31, US-32; E4 R7 modifica el cómputo (ver P3) |
| US-35 | Sumar el recargo por exceso de 4 h | R4 | Media | S | Lista | US-34, E2 R12 (`excedido`) |
| US-36 | Bloquear al usuario por dos excesos en 30 días | R5 | Alta | M | Lista (ver P2, P4) | US-35, E2 R3 (interfaz de bloqueo, `USUARIO_BLOQUEADO`), E2 R12 |
| US-37 | Contratar un bono | R6, R7, R8 | Media | M | Lista (ver P5) | E0 (usuarios semilla), E2 (`X-Usuario-Id`) |
| US-38 | Consultar mi cuenta (API) | R8, R9 | Media | M | BLOQUEADA por P1 (ruta y cuerpo no especificados) | US-36, US-37, US-34 |
| US-39 | Ver la pantalla "Mi cuenta" | R9 | Baja | M | BLOQUEADA por P1 (depende de US-38) | US-38 |

Dependencias entre épicas: E3 R1 se dispara en E2 R10; E3 R4 y R5 usan `excedido` de E2 R12; E2 R3 consume el bloqueo de E3 R5 (E2 deja la interfaz de «usuario bloqueado» y US-36 la rellena); E4 R5 y R7 modifican E2 y E3 (viaje no cobrado, P3).

---

## [US-31] Calcular el importe de una bici al devolverla

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como USUARIO quiero que al devolver una bici se calcule el importe de mi viaje para saber cuánto cuesta.

**Criterios de aceptación**

    Escenario: CA1 Bici de 30 min es gratis   # Cubre R1 de E3
      Dado que u1 (sin bono) tiene un préstamo de BICI con minutos = 30
      Cuando u1 devuelve la bici
      Entonces importeCent = 0 y recargoCent = 0

    Escenario: CA2 Primer bloque de 15 min   # Cubre R1 de E3
      Dado que u1 (sin bono) tiene un préstamo de BICI con minutos = 31
      Cuando u1 devuelve la bici
      Entonces importeCent = 50

    Escenario: CA3 Bloques de 15 min o fracción   # Cubre R1 de E3
      Dado que u1 (sin bono) tiene un préstamo de BICI con minutos = 46 (16 min extra = 2 bloques)
      Cuando u1 devuelve la bici
      Entonces importeCent = 100

    Escenario: CA4 Los segundos se redondean hacia arriba antes de tarifar   # Cubre R1 de E3
      Dado que u1 (sin bono) tiene un préstamo de BICI con duración real 30 min 01 s (minutos = 31)
      Cuando u1 devuelve la bici
      Entonces importeCent = 50

    Escenario: CA5 Límite del segundo bloque   # Cubre R1 de E3 (derivado de la tarifa)
      Dado que u1 (sin bono) tiene un préstamo de BICI con minutos = 45
      Cuando u1 devuelve la bici
      Entonces importeCent = 50 (15 min extra = 1 bloque)

**Prioridad:** alta · **Estimación:** S · **Dependencias:** E2 R10, `minutos` de E2.

---

## [US-32] Calcular el importe de un patinete al devolverlo

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como USUARIO quiero que al devolver un patinete se calcule el importe de mi viaje para saber cuánto cuesta.

**Criterios de aceptación**

    Escenario: CA1 Patinete de 10 min   # Cubre R1 de E3
      Dado que u1 (sin bono) tiene un préstamo de PATINETE con minutos = 10
      Cuando u1 devuelve el patinete
      Entonces importeCent = 200 (50 de desbloqueo + 10 x 15)

    Escenario: CA2 Patinete de 1 min paga desbloqueo más un minuto   # Cubre R1 de E3 (derivado)
      Dado que u1 (sin bono) tiene un préstamo de PATINETE con minutos = 1
      Cuando u1 devuelve el patinete
      Entonces importeCent = 65

    Escenario: CA3 El patinete no tiene minutos gratis   # Cubre R1 de E3 (derivado)
      Dado que u1 (sin bono) tiene un préstamo de PATINETE con duración real 5 min 01 s (minutos = 6)
      Cuando u1 devuelve el patinete
      Entonces importeCent = 140 (50 + 6 x 15)

**Prioridad:** alta · **Estimación:** S · **Dependencias:** E2 R10, US-31.

---

## [US-33] Aplicar el bono vigente al inicio del préstamo

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como USUARIO con bono quiero que se aplique el bono que tenía al empezar el viaje para pagar la tarifa con ventajas.

**Criterios de aceptación**

    Escenario: CA1 Bono PLUS en bici da 60 min gratis   # Cubre R2 de E3
      Dado que u2 tiene BONO_PLUS vigente y un préstamo de BICI con minutos = 90
      Cuando u2 devuelve la bici
      Entonces importeCent = 100 (60 gratis, 30 extra = 2 bloques) y bonoAplicado = "PLUS"

    Escenario: CA2 Bono PLUS en patinete da 50 % de descuento   # Cubre R2 de E3
      Dado que u2 tiene BONO_PLUS vigente y un préstamo de PATINETE con minutos = 10
      Cuando u2 devuelve el patinete
      Entonces importeCent = 100 (200 x 50 %) y bonoAplicado = "PLUS"

    Escenario: CA3 Bono caducado no se aplica   # Cubre R2 de E3
      Dado que son las 09:10 del 1-dic-2026 y u3 tiene BONO_BASICO del 1 al 30-nov (caducado)
      Y u3 tiene un préstamo de BICI con minutos = 60 iniciado hoy
      Cuando u3 devuelve la bici
      Entonces importeCent = 100 (30 extra = 2 bloques, tarifa estándar) y bonoAplicado = null

    Escenario: CA4 Cuenta el bono del instante de inicio, no el de la devolución   # Cubre R2 de E3 (derivado de la regla)
      Dado que u2 inicia un préstamo de BICI el 14-dic-2026 a las 23:30, con BONO_PLUS vigente
      Cuando u2 devuelve la bici el 15-dic-2026 a las 00:30 (minutos = 60)
      Entonces importeCent = 0 y bonoAplicado = "PLUS"

    Escenario: CA5 El bono cubre desde `desde` hasta `hasta`, ambos incluidos   # Cubre R2 de E3
      Dado que u2 tiene BONO_PLUS del 15-nov al 14-dic-2026
      Cuando u2 inicia un préstamo de BICI el 14-dic-2026 y otro el 15-dic-2026
      Entonces el primero lleva bonoAplicado = "PLUS" y el segundo bonoAplicado = null

    Escenario: CA6 BONO_BASICO no cambia el patinete   # Cubre R2 de E3 (derivado)
      Dado que un usuario con BONO_BASICO vigente tiene un préstamo de PATINETE con minutos = 10
      Cuando devuelve el patinete
      Entonces importeCent = 200 y bonoAplicado = "BASICO"

    Escenario: CA7 El 50 % de PLUS redondea .5 hacia arriba   # Cubre R2 de E3 (derivado)
      Dado que u2 tiene BONO_PLUS vigente y un préstamo de PATINETE con minutos = 7 (155 c)
      Cuando u2 devuelve el patinete
      Entonces importeCent = 78

**Prioridad:** alta · **Estimación:** M · **Dependencias:** US-31, US-32, US-37.

---

## [US-34] Limitar lo cobrado por el tope diario

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como USUARIO quiero no pagar más de 6,00 € por día natural en tarifas para tener un gasto máximo predecible.

**Criterios de aceptación**

    Escenario: CA1 El viaje se limita a lo que falta hasta el tope   # Cubre R3 de E3
      Dado que u1 ya pagó 500 c hoy (1-dic-2026) y devuelve un PATINETE de minutos = 10 (200 c)
      Cuando u1 devuelve el patinete
      Entonces importeCent = 100

    Escenario: CA2 Límite exacto: se llega justo a 6,00 €   # Cubre R3 de E3
      Dado que u1 ya pagó 400 c hoy y devuelve un PATINETE de minutos = 10 (200 c)
      Cuando u1 devuelve el patinete
      Entonces importeCent = 200 y el total del día es 600

    Escenario: CA3 Con el tope agotado el viaje cuesta 0   # Cubre R3 de E3
      Dado que u1 ya pagó 600 c hoy
      Cuando u1 devuelve un PATINETE de minutos = 10
      Entonces importeCent = 0

    Escenario: CA4 El día es el de la devolución   # Cubre R3 de E3
      Dado que u1 pagó 600 c el 30-nov-2026 e inicia un viaje de BICI el 30-nov a las 23:50
      Cuando u1 devuelve la bici el 1-dic-2026 a las 00:50 (minutos = 60, 100 c)
      Entonces importeCent = 100 (el tope se evalúa con los cargos del 1-dic)

    Escenario: CA5 El importe es el de después de bono y tope   # Cubre R3 de E3
      Dado que u2 (BONO_PLUS) ya pagó 500 c hoy
      Cuando devuelve un PATINETE de minutos = 10 (200 c, 100 c tras bono)
      Entonces importeCent = 100

**Prioridad:** alta · **Estimación:** M · **Dependencias:** US-31, US-32; E4 R7 puede modificar qué cuenta para el tope (P3).

---

## [US-35] Sumar el recargo por exceso de 4 h

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como gestor del campus quiero que el préstamo que supera las 4 h tenga un recargo de 5,00 € para disuadir de llevarse el vehículo medio día.

**Criterios de aceptación**

    Escenario: CA1 Recargo tras el tope   # Cubre R4 de E3
      Dado que u1 (sin bono, sin otros cargos hoy) devuelve una BICI de 4 h 20 min marcada `excedido`
      Cuando u1 devuelve la bici
      Entonces importeCent = 600 (tarifa limitada por el tope), recargoCent = 500 y totalCent = 1100

    Escenario: CA2 El recargo no cuenta para el tope   # Cubre R4 de E3
      Dado que u1 acaba de devolver el viaje del escenario CA1 (1100 c cobrados)
      Cuando u1 devuelve a continuación una BICI de minutos = 60 (100 c) el mismo día
      Entonces importeCent = 0 (el tope ya está agotado con 600 c de tarifa) y recargoCent = 0

    Escenario: CA3 Sin exceso no hay recargo   # Cubre R4 de E3
      Dado que u1 devuelve una BICI de 3 h 59 min (no `excedido`)
      Cuando u1 devuelve la bici
      Entonces recargoCent = 0

**Prioridad:** media · **Estimación:** S · **Dependencias:** US-34, E2 R12 (define cuándo se marca `excedido`).

---

## [US-36] Bloquear al usuario por dos excesos en 30 días

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como gestor del campus quiero que dos excesos en 30 días bloqueen al usuario 7 días para evitar el abuso del servicio.

**Criterios de aceptación**

    Escenario: CA1 Dos excesos en 30 días bloquean 7 días   # Cubre R5 de E3 (ver P2)
      Dado que u3 tiene préstamos `excedido` el 2-nov y el 20-nov-2026 (segundo exceso a las 10:00)
      Cuando se consulta el bloqueo de u3
      Entonces u3 está bloqueada hasta el 27-nov-2026 a las 10:00 (misma hora del segundo exceso)

    Escenario: CA2 Un bloqueado no puede desbloquear   # Cubre R5 de E3 (y E2 R3)
      Dado que son las 10:00 del 25-nov-2026 y u3 está bloqueada hasta el 27-nov
      Cuando u3 intenta desbloquear un vehículo
      Entonces recibe 409 con code `USUARIO_BLOQUEADO`

    Escenario: CA3 Con un solo exceso no hay bloqueo   # Cubre R5 de E3
      Dado que u1 tiene un único préstamo `excedido` el 20-nov-2026
      Cuando se consulta el bloqueo de u1
      Entonces u1 no está bloqueada

    Escenario: CA4 Dos excesos separados más de 30 días no bloquean   # Cubre R5 de E3 (derivado; ver P4)
      Dado que u1 tiene préstamos `excedido` el 1-oct-2026 y el 1-dic-2026
      Cuando se consulta el bloqueo de u1
      Entonces u1 no está bloqueada

    Escenario: CA5 Terminado el bloqueo se puede desbloquear de nuevo   # Cubre R5 de E3 (derivado; ver P4)
      Dado que u3 estaba bloqueada hasta el 27-nov-2026 a las 10:00 y es el 1-dic-2026 a las 09:10
      Cuando u3 desbloquea un vehículo disponible
      Entonces el desbloqueo se acepta

**Prioridad:** alta · **Estimación:** M · **Dependencias:** US-35, E2 R3 (interfaz de usuario bloqueado), E2 R12.

---

## [US-37] Contratar un bono

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como USUARIO quiero contratar un bono con `POST /api/usuarios/:id/bonos` para tener ventajas de tarifa durante 30 días.

**Criterios de aceptación**

    Escenario: CA1 Contratar un bono empezando hoy   # Cubre R6 de E3
      Dado que son las 09:10 del 1-dic-2026 y u1 no tiene bono
      Cuando u1 envía POST /api/usuarios/u1/bonos con { "tipo": "PLUS", "desde": "2026-12-01" }
      Entonces recibe 201 con el Bono: usuarioId = "u1", tipo = "PLUS", desde = "2026-12-01", hasta = "2026-12-30"

    Escenario: CA2 `desde` anterior a hoy   # Cubre R6 de E3
      Dado que es el 1-dic-2026 y u1 no tiene bono
      Cuando u1 envía POST /api/usuarios/u1/bonos con { "tipo": "PLUS", "desde": "2026-11-30" }
      Entonces recibe 422 con code `FECHA_NO_PERMITIDA`

    Escenario: CA3 Bono solapado con uno vigente   # Cubre R7 de E3
      Dado que u2 tiene BONO_PLUS hasta el 14-dic-2026
      Cuando u2 envía POST /api/usuarios/u2/bonos con { "tipo": "BASICO", "desde": "2026-12-10" }
      Entonces recibe 409 con code `BONO_YA_ACTIVO`

    Escenario: CA4 Bono que empieza justo después de acabar el anterior   # Cubre R7 de E3 (derivado)
      Dado que u2 tiene BONO_PLUS hasta el 14-dic-2026
      Cuando u2 envía POST /api/usuarios/u2/bonos con { "tipo": "BASICO", "desde": "2026-12-15" }
      Entonces recibe 201 con hasta = "2027-01-13"

    Escenario: CA5 Solo el titular contrata su bono   # Cubre R8 de E3
      Dado que la cabecera X-Usuario-Id es u1
      Cuando u1 envía POST /api/usuarios/u2/bonos con { "tipo": "BASICO", "desde": "2026-12-01" }
      Entonces recibe 409 con code `NO_ES_TITULAR`

**Prioridad:** media · **Estimación:** M · **Dependencias:** E0 (usuarios semilla), `X-Usuario-Id`. Ver P5 (orden de validación).

---

## [US-38] Consultar mi cuenta (API)  -- BLOQUEADA por P1

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como USUARIO quiero consultar mi cuenta (viaje en curso, bono, cargos del día, historial y bloqueo) para controlar mi gasto y mi estado.

Bloqueada por P1: la épica no define ruta, método ni cuerpo de respuesta. Los criterios siguientes son provisionales y se escriben a nivel de contenido, sin ruta.

**Criterios de aceptación (provisionales)**

    Escenario: CA1 Cuenta con bloqueo   # Cubre R9 de E3
      Dado que son las 10:00 del 25-nov-2026 y u3 está bloqueada hasta el 27-nov-2026 a las 10:00
      Cuando u3 consulta su cuenta
      Entonces la respuesta incluye el bloqueo con fecha de fin 27-nov-2026 10:00

    Escenario: CA2 Cuenta sin bloqueo   # Cubre R9 de E3
      Dado que u1 no tiene bloqueo
      Cuando u1 consulta su cuenta
      Entonces la respuesta no incluye bloqueo

    Escenario: CA3 Total pagado hoy   # Cubre R9 de E3
      Dado que u1 pagó 500 c hoy (1-dic-2026)
      Cuando u1 consulta su cuenta
      Entonces el total pagado hoy es 500 c

    Escenario: CA4 Solo el titular consulta su cuenta   # Cubre R8 de E3
      Dado que la cabecera X-Usuario-Id es u1
      Cuando u1 consulta la cuenta de u2
      Entonces recibe 409 con code `NO_ES_TITULAR`

**Prioridad:** media · **Estimación:** M · **Dependencias:** US-34, US-36, US-37.

---

## [US-39] Ver la pantalla "Mi cuenta"  -- BLOQUEADA por P1

Parte de la épica E3 · fichero: docs/epicas/E3.md

**Historia:** Como USUARIO quiero ver una pantalla "Mi cuenta" en castellano para ver mi bono, mi gasto de hoy frente al tope de 6,00 €, mi historial y mi aviso de bloqueo.

Bloqueada por P1, a través de US-38 (contrato de la API). El wireframe es orientativo.

**Criterios de aceptación (provisionales)**

    Escenario: CA1 Aviso de excesos   # Cubre R9 de E3
      Dado que u1 tiene 1 exceso en los últimos 30 días
      Cuando u1 abre "Mi cuenta"
      Entonces ve el aviso "Llevas 1 exceso de uso en los últimos 30 días. Al segundo: 7 días bloqueada."

    Escenario: CA2 Gasto del día frente al tope   # Cubre R9 de E3
      Dado que u1 pagó 500 c hoy
      Cuando u1 abre "Mi cuenta"
      Entonces ve "Hoy has pagado 5,00 € de 6,00 € (tope diario)"

    Escenario: CA3 Sin bono   # Cubre R9 de E3
      Dado que u1 no tiene bono
      Cuando u1 abre "Mi cuenta"
      Entonces ve "Bono: ninguno" y el botón "Contratar bono"

    Escenario: CA4 Historial con importes en euros   # Cubre R9 de E3
      Dado que u1 tiene un préstamo BC-2M8A de 100 c
      Cuando u1 abre "Mi cuenta"
      Entonces el historial muestra "1,00 €" con coma decimal

**Prioridad:** baja · **Estimación:** M · **Dependencias:** US-38.

---

## Preguntas abiertas

- P1 (bloquea US-38 y US-39). La épica no define la ruta, el método ni el cuerpo de respuesta de "Mi cuenta" (viaje en curso, bono, cargos del día, historial, bloqueo). Tampoco el HTTP y el cuerpo de la consulta de otro usuario (`NO_ES_TITULAR`).
- P2. E2 R12 ya define cuándo se marca un préstamo como `excedido`. Queda abierto qué hora es "la hora del segundo exceso" que inicia el bloqueo de R5 (US-36 CA1). Afecta a la fecha y hora de fin del bloqueo.
- P3. Viaje no cobrado (E4 R7): ¿cuenta para el tope diario? Afecta a US-34. (Ya recogida en `decisiones.md`.) La épica tampoco dice si un viaje con importe 0 por tope sigue contando como "pagado".
- P4. R5: ¿cómo se miden los "30 días" (ventana móvil desde el segundo exceso o desde el primero, límites inclusivos)? ¿El bloqueo termina exactamente en `hora del 2.º exceso + 7 días` (inclusivo o exclusivo)? CA4 y CA5 de US-36 son derivados. ¿Puede un tercer exceso volver a bloquear con la ventana ya consumida?
- P5. Orden de validación de R6 a R8: la épica no lo fija (no se pidió criterio de doble fallo). ¿`NO_ES_TITULAR` antes que `FECHA_NO_PERMITIDA` y `BONO_YA_ACTIVO`? ¿Qué pasa si `tipo` o `desde` tienen forma inválida (`VALIDACION`, 422 según decisiones)?

## Reglas R# sin cubrir

Ninguna. Hay reglas cubiertas solo por historias BLOQUEADAS por P1: R9 (US-38, US-39) y la parte de consulta de R8 (US-38).

## Trazabilidad

| Regla | Historia | Criterios |
|---|---|---|
| R1 | US-31 | CA1 a CA5 |
| R1 | US-32 | CA1 a CA3 |
| R2 | US-33 | CA1 a CA7 |
| R3 | US-34 | CA1 a CA5 |
| R4 | US-35 | CA1 a CA3 |
| R5 | US-36 | CA1 a CA5 |
| R6 | US-37 | CA1, CA2 |
| R7 | US-37 | CA3, CA4 |
| R8 | US-37, US-38 | US-37 CA5; US-38 CA4 (US-38 BLOQUEADA por P1) |
| R9 | US-38, US-39 | US-38 CA1 a CA3; US-39 CA1 a CA4 (US-38 y US-39 BLOQUEADAS por P1) |

Ejemplos de la épica (14): Bici gratis (US-31 CA1), Primer bloque (CA2), Bloques (CA3), Segundos (CA4), Patinete (US-32 CA1), Bono Plus bici (US-33 CA1), Bono Plus patinete (US-33 CA2), Bono caducado (US-33 CA3), Tope (US-34 CA1), Recargo (US-35 CA1), Bloqueo (US-36 CA1 y CA2), Bono solapado (US-37 CA3), Bono pasado (US-37 CA2), Bono ok (US-37 CA1).
