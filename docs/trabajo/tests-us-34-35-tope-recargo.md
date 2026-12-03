# Tests US-34 / US-35 (tope diario y recargo)

Fichero: `apps/api/src/domain/tarifas-tope.test.ts` (los tests de US-31/32/33 no se tocan).

| Criterio | Test |
|---|---|
| US-34 CA1 | `[US-34] CA1 el viaje se limita a lo que falta hasta el tope` |
| US-34 CA2 | `[US-34] CA2 límite exacto: se llega justo a 6,00 €` |
| US-34 CA3 | `[US-34] CA3 con el tope agotado el viaje cuesta 0` |
| US-34 CA4 | `[US-34] CA4 el día es el de la devolución (Madrid)` |
| US-34 CA5 | `[US-34] CA5 el importe es el de después de bono y tope` |
| US-34 cambio de día | `[US-34] el cambio de día se evalúa en Madrid` |
| US-35 CA1 | `[US-35] CA1 recargo tras el tope` |
| US-35 CA2 | `[US-35] CA2 el recargo no cuenta para el tope` |
| US-35 CA3 | `[US-35] CA3 sin exceso no hay recargo` |

Ejecución (`npx vitest run src/domain/tarifas-tope.test.ts`): 9 fallan, 0 pasan.
Motivo: `calcularCargo` y `pagadoEnDia` aún no existen en `tarifas.ts` (TypeError: not a function). Sin errores de sintaxis. Sin esperas reales: las fechas son literales.
