# Tests US-1 (listar estaciones)

Fichero: apps/api/src/routes/estaciones.test.ts

| Criterio | Test | Resultado |
|---|---|---|
| CA1 | [US-1] CA1 El listado excluye la estación inactiva | rojo (404 en vez de 200) |
| CA2 | [US-1] CA2 Una estación desactivada desaparece del listado | rojo (404 en vez de 200) |
| CA3 | [US-1] CA3 Orden por nombre con collation es-ES | rojo (404 en vez de 200) |

Ejecución: 3 failed (3), falta el endpoint GET /api/estaciones.
