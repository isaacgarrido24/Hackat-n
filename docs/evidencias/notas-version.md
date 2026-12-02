# Notas de versión

## base-comun (commit 17f9072)
- Andamiaje del monorepo (API Express + SQLite y web Vite React), factoría `createApp({db, now})` con reloj inyectable, formato de errores `{code, message}` y esquema E0–E4 (7 tablas, importes en céntimos) con semilla repetible (5 usuarios, 9 estaciones, 80 vehículos, 2 bonos, 2 préstamos excedidos y 1 incidencia).
- Verificado: build, dev y 27 tests de API en verde según la revisión; seed ejecutado dos veces con la misma salida. Sin issue (sin `Closes`). Pendiente: la web no tiene tests y la confirmación de `.claude/memory/decisiones.md` la debe revisar una persona.

## US-1 listar estaciones (commit 8cdc938, issue #6)
- `GET /api/estaciones` devuelve las estaciones activas `{id, nombre, capacidad}` ordenadas por nombre con collation es-ES (Ágora y Área entre las A); `activa` no se expone.
- Verificado: 3 tests de US-1 en verde (en rojo en 4d09644) y 30 tests de API en verde; revisión APROBADO con 2 hallazgos bajos pendientes (redacción de la spec `catalogo-estaciones` y falta de test de forma de respuesta).
