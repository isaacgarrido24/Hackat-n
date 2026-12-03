# Tests US-42 · Validar la descripción de la incidencia

Change: `us-42-validar-descripcion` (G2 aprobada). Regla R1, código `DESCRIPCION_INVALIDA`, 422.

## Criterio -> test

| Criterio | Fichero | Test |
|---|---|---|
| CA1 "mal" en B-005, OTRO | `apps/api/src/routes/incidencias-descripcion.test.ts` | `[US-42] CA1 ...` |
| CA2 sin descripcion | idem | `[US-42] CA2 ...` |
| CA3 "abcd" -> 422, "abcde" -> 201 | idem | dos tests `[US-42] CA3 ...` |
| CA4 200 caracteres -> 201 | idem | `[US-42] CA4 ...` |
| CA5 201 caracteres -> 422 sin fila | idem | `[US-42] CA5 ...` |
| Q-1 recorte y solo espacios | ruta y dominio | numérica/espacios/recortada; `validarDescripcion` y `reportarIncidencia` |
| Q-2 no cadena | ruta y dominio | `12345`, `null`, objeto, lista |
| Q-3 Unicode | `apps/api/src/domain/incidencias-descripcion.test.ts` | emojis 4/5/200/201 |
| Q-4 orden | ruta y dominio | B-999 + inválida -> 422; tipo ALARMA + inválida -> VALIDACION |
| Q-5 mensaje | dominio | texto propuesto |

## Ejecución (en rojo)

- `domain/incidencias-descripcion.test.ts`: 27 tests, 26 fallan, 1 pasa.
- `routes/incidencias-descripcion.test.ts`: 11 tests, 8 fallan, 3 pasan.
- Suite completa de `apps/api`: 198 tests, 34 fallan (los nuevos), 164 pasan; US-41 intacto.

Cómo fallan: en dominio, `validarDescripcion is not a function` y `DESCRIPCION_MIN` indefinido; en `reportarIncidencia`, no recorta, no lanza el código (SqliteError con null/ausente) o devuelve NO_ENCONTRADO antes. En ruta, zod devuelve VALIDACION o 201 en lugar de DESCRIPCION_INVALIDA.

## Pasan ya en verde (esperado)

- Ruta CA3 "abcde" y CA4 200 caracteres: US-41 ya acepta esos casos con 201.
- Ruta tipo desconocido + descripción inválida: zod ya da VALIDACION.
- Dominio: vehículo inexistente + descripción válida -> NO_ENCONTRADO (comportamiento de US-41 que debe conservarse).
