# Tasks

## 1. Tope diario y recargo

- [x] 1.1 En `apps/api/src/domain/tarifas.ts`, añadir `calcularCargo` (bono, tope, recargo, `bonoAplicado`); verificar US-34 CA1, CA2, CA3, CA5 y US-35 CA1, CA3 con `npm test` en apps/api.
- [x] 1.2 Añadir `pagadoEnDia` reutilizando `hoyMadrid` de `bonos.ts`; verificar US-34 CA4 y el cambio de día en Madrid, y US-35 CA2.
- [x] 1.3 Verificar que los tests de US-31/32/33 siguen en verde y que `git diff --stat` solo muestra dominio y tests.
