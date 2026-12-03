# Contrato US-23: exceso de 4 h al devolver

`POST /api/prestamos/:id/devolver` (rol: USUARIO). Entrada, errores y orden de validación sin cambios respecto a US-21.

Salida 200: `prestamo.excedido` es el valor real y `prestamo.excesoDesde` un campo nuevo.

Criterio (estricto): `excedido = prestamo.excedido == 1 || (now - inicio) > 4 h`. Exactamente 4 h no es exceso; 4 h y 1 s sí. Un préstamo ya marcado por el mantenimiento sigue excedido. Se escribe en el mismo UPDATE del préstamo, dentro de la transacción.

`excesoDesde`: `inicio + 4 h` en ISO con offset de Europe/Madrid si hay exceso; `null` si no.
