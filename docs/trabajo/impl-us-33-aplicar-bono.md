# Implementación US-33 aplicar bono

Rama: us-33-aplicar-bono. Capa: api (solo dominio).

## Tocado
- apps/api/src/domain/tarifas.ts: `calcularImporte` con bono (BICI con bono: 60 min gratis, luego 50 por bloque de 15; PATINETE PLUS: 50 % con `.5` hacia arriba vía `Math.floor((base+1)/2)`; BASICO sin cambio en patinete) y nueva `bonoVigente(bonos, inicio)` que reutiliza `hoyMadrid` de bonos.ts.
- openspec/changes/us-33-aplicar-bono/tasks.md: tareas 1.1-1.3 marcadas.
- Tests no editados.

## Resultado (npm test en apps/api)
Test Files 10 passed (10); Tests 85 passed (85). tarifas.test.ts: 16 passed (incluye US-31/32).

## Desviaciones
Ninguna. Sin commit ni push, según encargo.
