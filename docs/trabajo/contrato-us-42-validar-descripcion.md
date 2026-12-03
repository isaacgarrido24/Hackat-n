# Contrato US-42: validar la descripción de la incidencia (API)

Ruta: `POST /api/vehiculos/:id/incidencias` (como US-41), cabecera `X-Usuario-Id`.

## Regla R1
`descripcion` se recorta (trim) y debe tener entre 5 y 200 caracteres Unicode (puntos de código). Se guarda y devuelve el texto recortado.

## 422 DESCRIPCION_INVALIDA
`{ "code": "DESCRIPCION_INVALIDA", "message": "La descripción es obligatoria y debe tener entre 5 y 200 caracteres" }`
Casos: falta, no es cadena, solo espacios, menos de 5 o más de 200 caracteres tras recortar. No se crea incidencia.

## Orden de validación
1. Cabecera y `tipo` (422 VALIDACION).
2. Descripción (422 DESCRIPCION_INVALIDA).
3. Vehículo existente (404 NO_ENCONTRADO).

## Ejemplos (B-005)
- `{ "tipo": "OTRO", "descripcion": "Ruido" }` -> 201 (5 caracteres), descripcion "Ruido".
- `{ "tipo": "OTRO", "descripcion": "   Ruido   " }` -> 201, descripcion "Ruido".
- `{ "tipo": "OTRO", "descripcion": "Ruid" }` -> 422 DESCRIPCION_INVALIDA.
- `{ "tipo": "OTRO" }` o `"descripcion": 123` -> 422 DESCRIPCION_INVALIDA.
- 200 caracteres -> 201; 201 -> 422 DESCRIPCION_INVALIDA.
