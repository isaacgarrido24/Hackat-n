# Tasks

## 1. Bono en la tarifa

- [x] 1.1 En `apps/api/src/domain/tarifas.ts`, quitar el error con bono y aplicar BICI 60 min gratis y PATINETE PLUS 50 % (`.5` hacia arriba); verificar CA1, CA2, CA6, CA7 y CA8 con `npm test` en apps/api.
- [x] 1.2 Añadir `bonoVigente(bonos, inicio)` reutilizando `hoyMadrid` de `bonos.ts`; verificar CA3, CA4 (zona horaria) y CA5.
- [x] 1.3 Verificar que los tests de US-31/32 siguen en verde y que `git diff --stat` solo muestra dominio y tests.
