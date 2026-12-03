# Implementación US-34/35 (tope diario y recargo)

- Tocado: `apps/api/src/domain/tarifas.ts` (añadidos `TOPE_DIARIO_CENT`, `RECARGO_EXCESO_CENT`, `calcularCargo`, `pagadoEnDia`).
- Tests: `npx vitest run src/domain` en apps/api: 8 ficheros, 69 tests en verde (incluye tarifas-tope 9/9 y tarifas US-31/32/33).
- Tareas 1.1-1.3 marcadas en tasks.md.
- Desviaciones: ninguna. El implementador no hizo commit, push ni merge; el commit de la implementación lo hizo el orquestador: f0f35d2.
