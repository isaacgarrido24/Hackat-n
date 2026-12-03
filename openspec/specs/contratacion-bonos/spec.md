# contratacion-bonos Specification

## Purpose

Permite a un usuario contratar un bono de 30 días con ventajas de tarifa mediante la API, garantizando que solo el titular lo contrata, que no empieza en el pasado y que no se solapa con otro bono.

## Requirements

### Requirement: Contratar un bono
El sistema SHALL ofrecer `POST /api/usuarios/:id/bonos` con cuerpo `{ tipo, desde }` (`tipo` ∈ `BASICO` | `PLUS`; `desde` = `YYYY-MM-DD`) y, si es válido, SHALL responder 201 con el Bono `{ id, usuarioId, tipo, desde, hasta }`, donde `hasta` = `desde` + 29 días. "Hoy" es la fecha del reloj inyectable en Europe/Madrid.

#### Scenario: CA1 Contratar un bono empezando hoy
- **GIVEN** que son las 09:10 del 1-dic-2026 y u1 no tiene bono
- **WHEN** u1 envía `POST /api/usuarios/u1/bonos` con `{ "tipo": "PLUS", "desde": "2026-12-01" }`
- **THEN** recibe 201 con el Bono: `usuarioId = "u1"`, `tipo = "PLUS"`, `desde = "2026-12-01"`, `hasta = "2026-12-30"`

#### Scenario: CA4 Bono que empieza justo después de acabar el anterior
- **GIVEN** que u2 tiene BONO_PLUS hasta el 14-dic-2026
- **WHEN** u2 envía `POST /api/usuarios/u2/bonos` con `{ "tipo": "BASICO", "desde": "2026-12-15" }`
- **THEN** recibe 201 con `hasta = "2027-01-13"`

#### Scenario: El bono contratado queda guardado
- **GIVEN** que u1 contrata con éxito un bono `PLUS` desde el 1-dic-2026
- **WHEN** se consulta la tabla `bonos`
- **THEN** existe una fila de u1 con `desde = 2026-12-01` y `hasta = 2026-12-30`

### Requirement: La fecha de inicio no puede ser pasada
El sistema SHALL rechazar con 422 y `code` `FECHA_NO_PERMITIDA` un `desde` anterior a hoy, y SHALL NOT crear el bono.

#### Scenario: CA2 `desde` anterior a hoy
- **GIVEN** que es el 1-dic-2026 y u1 no tiene bono
- **WHEN** u1 envía `POST /api/usuarios/u1/bonos` con `{ "tipo": "PLUS", "desde": "2026-11-30" }`
- **THEN** recibe 422 con `code` `FECHA_NO_PERMITIDA`

### Requirement: No se solapan bonos
El sistema SHALL rechazar con 409 y `code` `BONO_YA_ACTIVO` la contratación cuyo periodo `[desde, hasta]` comparta algún día con otro bono del mismo usuario, extremos incluidos.

#### Scenario: CA3 Bono solapado con uno vigente
- **GIVEN** que u2 tiene BONO_PLUS hasta el 14-dic-2026
- **WHEN** u2 envía `POST /api/usuarios/u2/bonos` con `{ "tipo": "BASICO", "desde": "2026-12-10" }`
- **THEN** recibe 409 con `code` `BONO_YA_ACTIVO`

### Requirement: Solo el titular contrata su bono
El sistema SHALL rechazar con 409 y `code` `NO_ES_TITULAR` la petición cuyo `:id` no coincida con el usuario de `X-Usuario-Id`, y SHALL NOT crear el bono.

#### Scenario: CA5 Solo el titular contrata su bono
- **GIVEN** que la cabecera `X-Usuario-Id` es u1
- **WHEN** u1 envía `POST /api/usuarios/u2/bonos` con `{ "tipo": "BASICO", "desde": "2026-12-01" }`
- **THEN** recibe 409 con `code` `NO_ES_TITULAR`

### Requirement: Orden de validación y cuerpo inválido
El sistema SHALL validar en este orden y devolver el primer fallo: (1) forma del cuerpo, (2) titular, (3) fecha, (4) solapamiento. Un `tipo` distinto de `BASICO`/`PLUS` o un `desde` que no sea una fecha `YYYY-MM-DD` real SHALL dar 422 con `code` `VALIDACION`. Sin cabecera `X-Usuario-Id` no hay titular y SHALL dar 409 `NO_ES_TITULAR`.

#### Scenario: Cuerpo con forma inválida
- **GIVEN** que u1 no tiene bono
- **WHEN** u1 envía `POST /api/usuarios/u1/bonos` con `{ "tipo": "ORO", "desde": "2026-12-01" }`
- **THEN** recibe 422 con `code` `VALIDACION`

#### Scenario: Forma inválida antes que titular
- **GIVEN** que la cabecera `X-Usuario-Id` es u1
- **WHEN** u1 envía `POST /api/usuarios/u2/bonos` con `{ "tipo": "ORO", "desde": "2026-12-01" }`
- **THEN** recibe 422 con `code` `VALIDACION`

#### Scenario: Titular antes que fecha
- **GIVEN** que la cabecera `X-Usuario-Id` es u1
- **WHEN** u1 envía `POST /api/usuarios/u2/bonos` con `{ "tipo": "BASICO", "desde": "2026-11-30" }`
- **THEN** recibe 409 con `code` `NO_ES_TITULAR`

#### Scenario: Fecha antes que solapamiento
- **GIVEN** que u2 tiene BONO_PLUS hasta el 14-dic-2026 y es el 1-dic-2026
- **WHEN** u2 envía `POST /api/usuarios/u2/bonos` con `{ "tipo": "BASICO", "desde": "2026-11-30" }`
- **THEN** recibe 422 con `code` `FECHA_NO_PERMITIDA`

#### Scenario: Sin cabecera X-Usuario-Id
- **GIVEN** que la petición no lleva la cabecera `X-Usuario-Id`
- **WHEN** se envía `POST /api/usuarios/u1/bonos` con `{ "tipo": "PLUS", "desde": "2026-12-01" }`
- **THEN** recibe 409 con `code` `NO_ES_TITULAR` y no se crea ningún bono
