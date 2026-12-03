# Contrato US-1: listar estaciones

## GET /api/estaciones

- Cabecera: `X-Usuario-Id` (u1...u5), la valida el middleware común.
- Entrada: ninguna (sin query ni body; sin paginación).
- Respuesta 200: array de `{ id: string, nombre: string, capacidad: number }`.
  - Solo estaciones con `activa = 1`.
  - Orden por `nombre` con collation es-ES (Ágora y Área entre las A, no al final).
  - `activa` no se expone.
- Ejemplo: `[{ "id": "ST-08", "nombre": "Acceso Camino de Vera", "capacidad": 16 }]`
- Errores: ninguno propio de esta ruta. Los comunes (usuario ausente o desconocido) los gestiona el middleware de base común.
