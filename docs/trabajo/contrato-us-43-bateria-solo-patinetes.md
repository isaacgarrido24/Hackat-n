# Contrato US-43: BATERIA solo sobre patinetes (API)

Ruta: `POST /api/vehiculos/:id/incidencias` (como US-41/US-42), cabecera `X-Usuario-Id`.

## Regla R2
Una incidencia de tipo `BATERIA` solo se puede reportar sobre un vehículo de tipo `PATINETE`. Los demás tipos se aceptan sobre cualquier vehículo.

## 422 TIPO_NO_APLICABLE
`{ "code": "TIPO_NO_APLICABLE", "message": "El tipo BATERIA solo se puede reportar sobre un patinete" }`
Se devuelve cuando `tipo` es `BATERIA` y el vehículo no es `PATINETE`. No se crea incidencia.

## Orden de validación
1. Cabecera y `tipo` (422 VALIDACION).
2. Descripción (422 DESCRIPCION_INVALIDA, R1).
3. Vehículo existente (404 NO_ENCONTRADO).
4. Tipo aplicable al vehículo (422 TIPO_NO_APLICABLE, R2).

## Ejemplos
- B-005 (bici) `{ "tipo": "BATERIA", "descripcion": "No carga nada" }` -> 422 TIPO_NO_APLICABLE.
- B-005 `{ "tipo": "FRENOS", "descripcion": "Frenos flojos" }` -> 201.
- P-018 (patinete) `{ "tipo": "BATERIA", "descripcion": "No carga nada" }` -> 201, gravedad LEVE.
- Vehículo inexistente con `BATERIA` -> 404 NO_ENCONTRADO (el 404 precede a R2).
