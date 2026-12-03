# Contrato US-41: reportar una incidencia (API)

## Ruta
`POST /api/vehiculos/:id/incidencias` con cabecera `X-Usuario-Id`.

## Cuerpo
`{ "tipo": "FRENOS|PINCHAZO|BATERIA|LUCES|CADENA|OTRO", "descripcion": "string" }`
La gravedad no se envía: GRAVE para FRENOS y PINCHAZO, LEVE para el resto.

## 201
Ejemplo (u1, B-004, 09:10 de Madrid del 1-dic-2026):
```json
{ "id": "IN-002", "vehiculoId": "B-004", "usuarioId": "u1", "tipo": "LUCES", "gravedad": "LEVE",
  "descripcion": "Luz trasera no enciende", "estado": "ABIERTA",
  "creadaEn": "2026-12-01T08:10:00.000Z", "resueltaEn": null }
```
Otros: PINCHAZO en B-003 -> gravedad GRAVE; BATERIA en P-018 -> gravedad LEVE.

## 404
Vehículo inexistente (p. ej. B-999): `{ "code": "NO_ENCONTRADO", "message": "Vehículo no encontrado: B-999" }`. No se crea incidencia.

## 422
`{ "code": "VALIDACION", "message": "..." }` si falta la cabecera `X-Usuario-Id`, si `tipo` es desconocido o falta, o si `descripcion` no es una cadena. La forma se valida antes de buscar el vehículo.
