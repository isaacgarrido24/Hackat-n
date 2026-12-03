# Impl us-31-32-importe-viaje

Capa: api (solo dominio). Sin endpoint, sin cambios en devolución ni esquema.

## Tocado
- Nuevo: apps/api/src/domain/tarifas.ts (`calcularImporte`).
  - BICI: minutos <= 30 -> 0; si no 50 * ceil((minutos-30)/15).
  - PATINETE: 50 + 15 * minutos.
  - bono != null lanza error (pendiente US-33; no se prueba).
- tasks.md: 1.1 y 1.2 marcadas.

## Pruebas (npx vitest run src/domain/tarifas.test.ts, en apps/api)
Test Files 1 passed (1)
Tests 8 passed (8)

No se ha ejecutado la suite completa. git status: solo tarifas.ts como fichero de código nuevo.

## Desviaciones
Ninguna. Sin commit (lo hace el solicitante).
