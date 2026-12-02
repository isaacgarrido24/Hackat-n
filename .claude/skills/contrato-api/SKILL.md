---
name: contrato-api
description: Cómo leer, resumir y respetar el contrato de API de una épica de BiciCampus (rutas, cuerpos, errores 409/422 con { code, message }) al implementar, probar o revisar. Úsalo antes de tocar apps/api o apps/web. No sirve para inventar endpoints ni para cambiar el contrato.
---

# Contrato de API: el croquis del backend

El contrato vive en la épica (`docs/epicas/<id>.md`) y se recoge en la spec del change. El frontend NO debe leer el código del backend: lee un croquis corto que solo dice qué se puede llamar.

## Croquis `docs/trabajo/contrato-<id>.md` (lo escribe quien implementa la capa api)

    POST /api/<ruta>          (rol: USUARIO | OPERARIO | GESTOR)
      entra:  { "campo": tipo, ... }
      sale:   201 { "campo": ejemplo }
      errores:
        409 CODIGO_EXACTO     cuándo ocurre, en una frase
        422 CODIGO_EXACTO     cuándo ocurre, en una frase
    GET /api/<ruta>
      sale:   200 [ { ... } ]

Sin lógica interna, sin implementación. Una entrada por endpoint, con ejemplo de JSON.

## Reglas
- Los `code`, los HTTP y los nombres de campo se copian TAL CUAL de la épica.
- Los errores de negocio devuelven `{ code, message }` con `409` o `422` (norma de E0). Excepción documentada: `GET /estaciones/{id}` de una estación inactiva devuelve `404` (E1).
- Varias épicas NO fijan el HTTP de cada código (E2, E3, E4, E5). Ese mapeo es una decisión del equipo: se registra en `.claude/memory/decisiones.md` y se aplica igual en toda la API. Nunca se elige por cuenta propia a mitad de una historia.
- Si fallan varias reglas, se devuelve el error de la primera según el orden de la tabla de la épica (E2).
- Importes enteros en céntimos y horas en `Europe/Madrid`.
- Algunas rutas o cuerpos figuran como «no especificado» en la épica (por ejemplo el cambio de estado de una incidencia en E4): es una pregunta abierta para una persona, no algo que se inventa.
- Un test de contrato por cada código de error documentado.
- La capa web mapea cada `code` a un mensaje en castellano y trabaja solo con el croquis.
- El contrato no se cambia por comodidad: si hay que cambiarlo, es una desviación (`SPEC-DESVIADA`) y se corrige la spec primero.
- Un CR que toca el contrato actualiza primero la spec y el croquis, y después el código de las dos capas.
