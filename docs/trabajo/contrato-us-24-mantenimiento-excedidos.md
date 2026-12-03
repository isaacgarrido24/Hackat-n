# Contrato US-24: mantenimiento, préstamos excedidos

`POST /api/mantenimiento/ejecutar` (sin cuerpo). Requiere solo `X-Usuario-Id` válido; sin comprobación de rol (cualquier usuario, incluido USUARIO).

Respuesta 200: `{ marcados: [{ codigo, excesoDesde }] }`.
- Marca `excedido = 1` en cada préstamo `EN_CURSO` con `now > inicio + 4 h` (estricto; a las 4 h exactas no). Sigue `EN_CURSO`, sin `fin` ni `minutos`.
- `excesoDesde` = `inicio + 4 h`, ISO con offset de Madrid (ej. `2026-12-01T13:10:00+01:00`), no el momento de detección. No se guarda: se deriva; E3 debe usar el mismo criterio.
- Idempotente: una segunda ejecución devuelve `marcados: []` y no cambia nada. `marcados` solo lista los recién marcados.
- Depende solo del reloj inyectado. Sin errores específicos.
