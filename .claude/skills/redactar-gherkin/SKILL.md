---
name: redactar-gherkin
description: Cómo escribir criterios de aceptación en Gherkin para las historias de BiciCampus, trazados a las reglas R# de la épica y a los códigos de error del contrato. Úsalo al redactar o revisar historias de usuario y al nombrar tests. No sirve para escribir código ni specs de OpenSpec.
---

# Criterios de aceptación en Gherkin

## Formato (coincide con `.github/ISSUE_TEMPLATE/historia-usuario.md`)
Un escenario por regla de negocio, en castellano:

    Escenario: CA1 <nombre corto que describe la regla>   # Cubre R3 de E2
      Dado <estado inicial concreto, con datos>
      Cuando <una sola acción del rol>
      Entonces <resultado observable>
      Y <HTTP y `code` del contrato, si aplica>

## Reglas del equipo
- Un «Cuando» por escenario. Si hay dos, son dos escenarios.
- Datos concretos (usuario u1, patinete P-018 con 19 % de batería, estación ST-03 con 0 docks libres), nunca «un usuario cualquiera».
- Por cada regla: un escenario feliz, uno en el límite exacto (patinete con 19 % frente a 20 % de batería, 21:59 frente a 22:00, tope de 6,00 €) y al menos uno de error.
- Los errores de negocio citan el HTTP y el `code` EXACTO de la épica. Si la épica no define el HTTP, usa el que figura en `.claude/memory/decisiones.md`; si tampoco está, pregunta (Preguntas abiertas).
- Importes en céntimos enteros y horas en `Europe/Madrid`.
- Lo que dependa del tiempo (reserva de 10 minutos, tope diario, tarifa por tramo) se describe con reloj simulado: «Dado que son las 08:00», «Cuando pasan 11 minutos».
- Referencia siempre la regla: `# Cubre R<k> de <épica>`.
- No inventes funcionalidad fuera del apartado «alcance» de la épica.

## Nombre del test
`CA<k> · <resumen>` dentro de `describe('[US-<n>] ...')`, para que la trazabilidad criterio → test sea directa.

## Antes de dar por buena una historia
- [ ] ¿Cada escenario se puede convertir en un test sin hacer preguntas?
- [ ] ¿Aparece el código de error exacto del contrato?
- [ ] ¿Cada regla R# de la épica tiene al menos un escenario en la tabla de trazabilidad?
