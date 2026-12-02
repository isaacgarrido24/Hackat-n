# plataforma-base Specification

## Purpose

Define el arranque del monorepo, la factoría createApp con reloj inyectable, el usuario de demo por cabecera y el formato de errores de la API.

## Requirements

### Requirement: Arranque y scripts de raíz
El repositorio SHALL ser un monorepo npm workspaces cuyo `package.json` raíz define los scripts
`dev`, `test`, `build` y `seed`, y SHALL arrancar en local con `npm install && npm run dev`, sin
Docker ni servicios externos.

#### Scenario: Instalación y build
- **WHEN** se ejecuta `npm install` y `npm run build`
- **THEN** ambos terminan con código 0

#### Scenario: Puertos de desarrollo
- **WHEN** se ejecuta `npm run dev`
- **THEN** la API escucha en el puerto 3001 y la web en el 5173, con proxy de `/api` a 3001

### Requirement: Factoría de la aplicación con reloj inyectable
La API SHALL exponerse mediante `createApp({ db, now })`, donde `now` es una función que devuelve
`Date`. Ningún código SHALL leer `new Date()` ni `Date.now()` fuera del punto donde se construye
el reloj de producción.

#### Scenario: Reloj por defecto en tests
- **WHEN** un test crea la app sin indicar reloj
- **THEN** `now()` devuelve 2026-12-01 09:10 Europe/Madrid

#### Scenario: Reloj controlable
- **WHEN** un test pasa `now` fijado a otra hora
- **THEN** toda lógica que dependa de la hora usa esa hora

### Requirement: Usuario de demo por cabecera
La API SHALL identificar al usuario actual por la cabecera `X-Usuario-Id` (u1…u5), sin login. Todas
las rutas SHALL colgar de `/api`.

#### Scenario: Usuario válido
- **WHEN** llega una petición con `X-Usuario-Id: u1`
- **THEN** el usuario actual es u1 con su rol

#### Scenario: Usuario inexistente
- **WHEN** llega `X-Usuario-Id: u99`
- **THEN** la API responde 422 con `{ code: "VALIDACION", message }`

### Requirement: Formato de errores
Los errores de negocio SHALL devolver `{ code, message }`. 422 para datos inválidos
(`DESCRIPCION_INVALIDA`, `FECHA_NO_PERMITIDA`, `TIPO_NO_APLICABLE`, `VALIDACION`), 409 para el resto
de errores de negocio (incluido `ROL_NO_AUTORIZADO`) y 404 para recurso inexistente o estación
inactiva. zod valida solo la forma; las reglas con código propio las comprueba el dominio.

#### Scenario: Ruta inexistente
- **WHEN** se pide una ruta que no existe bajo `/api`
- **THEN** la respuesta es 404 con `{ code, message }`

#### Scenario: Error de dominio
- **WHEN** el dominio lanza un error con código `ROL_NO_AUTORIZADO`
- **THEN** la API responde 409 con `{ code: "ROL_NO_AUTORIZADO", message }`

### Requirement: Reglas como lista ordenada de validadores
El dominio SHALL ofrecer un ayudante que ejecute una lista ordenada de validadores y devuelva el
primer error, y SHALL ser funciones puras con el reloj como parámetro.

#### Scenario: Primer error según el orden
- **WHEN** fallan varios validadores
- **THEN** se devuelve el error del primero de la lista
