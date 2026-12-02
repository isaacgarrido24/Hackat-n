# Decisiones del equipo nico

> Formato: fecha · decisión · motivo · quién. Los agentes LEEN este fichero al empezar y lo
> ACTUALIZAN solo cuando una persona confirma la decisión.

## Glosario
Ver `.claude/memory/glosario.md`.

## Decisiones
- 2026-12-02 · Sistema de 4 agentes (analista, publicador-historias, implementador, revisor-independiente) · cubren las 5 fases del ciclo y el repo prefiere pocos agentes · <persona>
- 2026-12-02 · Modelo por defecto sonnet; haiku solo para publicar issues; opus no se usa salvo excepción justificada en `docs/evidencias/` · coste y normas · <persona>
- 2026-12-02 · Los agentes se pasan rutas de fichero, no contenido · contexto y coste · <persona>
- 2026-12-02 · Puertas humanas: G1 historias (línea `ESTADO: APROBADO`), G2 spec (`g2-<id>.ok`), G3 QA (confirmación de push y PR) · el agente no se aprueba a sí mismo · <persona>
- 2026-12-02 · El implementador escribe los tests; el revisor, sin Edit ni Write, los comprueba y ejecuta · independencia · <persona>
- 2026-12-02 · El backend deja un croquis de contrato (`docs/trabajo/contrato-<id>.md`) que lee el frontend · menos contexto, menos acoplamiento · <persona>
- 2026-12-02 · Tope de 2 vueltas en cualquier bucle de corrección · presupuesto · <persona>

- 2026-12-02 · Orden de construcción: E1 → E2 → E3 → E4 (E5 stretch). E2 R3 depende del bloqueo de E3 R5: en E2 se deja una interfaz de «usuario bloqueado» y E3 la rellena · E0 y dependencias · <persona>
- 2026-12-02 · HTTP de los errores de negocio (las épicas solo fijan 404 en E1; E0 dice 409 o 422): PENDIENTE de decidir. Propuesta: estado del recurso o conflicto de reglas → 409; datos de entrada inválidos → 422 · <persona>

## Lecciones
- <qué falló, qué cambiamos, qué agente lo absorbió>
