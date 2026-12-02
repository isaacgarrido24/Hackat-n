# Decisiones del equipo

> Formato: fecha · decisión · motivo · quién. Los agentes LEEN este fichero al empezar y lo
> ACTUALIZAN solo cuando una persona confirma la decisión.

## Glosario
Ver `.claude/memory/glosario.md`.

## Decisiones
- 2026-12-02 · Sistema de 6 agentes (analista, publicador-historias, probador, implementador, revisor-independiente, escribano) · cubren las 5 fases y separan quien prueba, programa y revisa · <persona>
- 2026-12-02 · Modelo por defecto sonnet; haiku para publicar issues y redactar evidencias; opus solo puntual y justificado en `docs/evidencias/` · coste y normas · <persona>
- 2026-12-02 · Los agentes se pasan rutas de fichero, no contenido · contexto y coste · <persona>
- 2026-12-02 · Puertas humanas: G1 historias (`ESTADO: APROBADO`), G2 spec (`g2-<id>.ok`), G3 veredicto, G4 push, PR y merge · el agente no se aprueba a sí mismo · <persona>
- 2026-12-02 · El probador escribe los tests antes del código; el implementador no los edita; el revisor, sin Edit ni Write, los comprueba · independencia · <persona>
- 2026-12-02 · El backend deja un croquis de contrato (`docs/trabajo/contrato-<id>.md`) que lee el frontend · menos contexto, menos acoplamiento · <persona>
- 2026-12-02 · Tope de 2 vueltas en cualquier bucle de corrección · presupuesto · <persona>

- 2026-12-02 · Orden de construcción: E1 → E2 → E3 → E4 (E5 stretch). E2 R3 depende del bloqueo de E3 R5: en E2 se deja una interfaz de «usuario bloqueado» y E3 la rellena · E0 y dependencias · <persona>
- 2026-12-02 · Presupuesto de trabajo: 40 $ y unas 5 h por persona; prioridad E1 y E2 antes que más piezas · <persona>

## Base común (PROPUESTA: una persona la confirma antes de la primera historia)
- API bajo `/api` (lo fija `stack-y-estandares.md`). Usuario de demo en la cabecera `X-Usuario-Id` (u1…u5).
- `createApp({ db, now })`; en tests el reloj por defecto es 2026-12-01 09:10 Europe/Madrid.
- HTTP: 422 para datos inválidos (`DESCRIPCION_INVALIDA`, `FECHA_NO_PERMITIDA`, `TIPO_NO_APLICABLE`, `VALIDACION`); 409 para el resto de errores de negocio, incluido `ROL_NO_AUTORIZADO`; 404 para recurso inexistente o estación inactiva (E1).
- zod valida solo la forma; las reglas con código propio las comprueba el dominio.
- Reglas como lista ordenada de validadores; estados del vehículo en un único módulo (lo amplía CR1).
- Mantenimiento (caducar reservas, marcar excedidos): `POST /api/mantenimiento/ejecutar`, sin cron.

## Preguntas abiertas para un coach
- Reserva caducada (E2 R6): tras caducar el vehículo vuelve a DISPONIBLE, pero el ejemplo exige `RESERVA_CADUCADA`.
- Excedido en curso (E2 R12 y E3 R5): ¿cuenta desde que se marca o desde inicio + 4 h?
- Viaje no cobrado (E4 R7): ¿cuenta para el tope diario?

## Lecciones
- <qué falló, qué cambiamos, qué agente lo absorbió>
