# Notas de versión

## base-comun (commit 17f9072)
- Andamiaje del monorepo (API Express + SQLite y web Vite React), factoría `createApp({db, now})` con reloj inyectable, formato de errores `{code, message}` y esquema E0–E4 (7 tablas, importes en céntimos) con semilla repetible (5 usuarios, 9 estaciones, 80 vehículos, 2 bonos, 2 préstamos excedidos y 1 incidencia).
- Verificado: build, dev y 27 tests de API en verde según la revisión; seed ejecutado dos veces con la misma salida. Sin issue (sin `Closes`). Pendiente: la web no tiene tests y la confirmación de `.claude/memory/decisiones.md` la debe revisar una persona.

## US-37 contratar bono (issue #39, commit a0cb3b5)
- `POST /api/usuarios/:id/bonos` crea un bono de 30 días con `{ tipo: BASICO|PLUS, desde }` (201, `hasta` = `desde` + 29 días) y rechaza con 409 `NO_ES_TITULAR`, 422 `FECHA_NO_PERMITIDA`, 409 `BONO_YA_ACTIVO` y 422 `VALIDACION` (incluidas las fechas inexistentes o fuera de rango, que antes daban 500).
- Verificado: 15/15 tests de `bonos.test.ts`, 42/42 en API, build OK; revisión 2 APROBADO. LIMITACIÓN CONOCIDA: con `desde` = 9999-12-31 la petición se acepta y `hasta` sale malformado (`+010000-01`); decisión de la persona, no acotada en esta versión.
