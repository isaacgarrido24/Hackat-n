# Guion del pitch · BiciCampus

Cifras tomadas del repo el 2026-12-03 a las 17:21 (API, historias y changes comprobados en `main` tras #97; los tests de la web no se pudieron ejecutar en esa máquina por falta de `jsdom`). **Antes de salir, volved a ejecutar los comandos de la última sección**: si cambia algún número, cambiadlo aquí y en las diapositivas.

| Dato | Valor | Fuente |
|---|---|---|
| Historias cerradas en `main` | **34** de 51 publicadas | `gh issue list --label historia --state closed` |
| Tests | **383 en verde**: 363 de la API (43 ficheros, medidos 17:21) y 20 de la web (4 ficheros, medidos en PC3) | `npm test` |
| Agentes | **6 subagentes + orquestador** `/ciclo` y `/cambio` | `.claude/agents/`, `.claude/commands/` |
| Puertas humanas | **4** (G1 historias, G2 spec, G3 veredicto, G4 entrega) | `docs/evidencias/sistema-agentes.md` |
| Coste en la máquina de PC3 | **12,21 $ de 50 $** (24 %), 25 sesiones | `node .claude/hooks/budget.js report` |
| Changes de OpenSpec archivados | 28 | `openspec/changes/archive/` |

## 1. Problema y enfoque (30 s)

- BiciCampus: préstamo de bicis y patinetes en la UPV. El producto no lleva IA; **la IA construye**.
- Nuestra apuesta: un **sistema de agentes con SDD**, en el que la spec manda y ninguna IA se aprueba a sí misma.

## 2. El sistema de agentes (90 s) · criterio A

Diagrama de `sistema-agentes.md`:

`analista` (Sonnet) → **G1** → `publicador` (Haiku) → `openspec-propose` → **G2** → `probador` (Sonnet, tests en rojo) → `implementador` (Sonnet) → `revisor-independiente` (sin Edit) → **G3** → `escribano` (Haiku) → **G4** → `main`

- **Separación de poderes:** quien programa no escribe sus tests ni los revisa. El revisor no tiene herramientas de escritura.
- **Contratos por rutas:** los agentes no se pasan contenido, se pasan ficheros (`docs/trabajo/historias-*` → `openspec/changes/*` → tests → `revision-*` → `evidencias/`).
- **Memoria:** `.claude/memory/decisiones.md` y las skills `contrato-api` y `redactar-gherkin`.
- **Modelos:** Haiku para lo mecánico, Sonnet para razonar y Opus solo con justificación.

## 3. SDD y trazabilidad (60 s) · criterio B

Un ejemplo en vivo de `trazabilidad.md`: épica → historia → criterio Gherkin → spec → test → commit. `trazabilidad-auto.md` se genera con un script, sin IA.

## 4. Guardarraíles (45 s) · criterio C

- Hook `guardia.js`: cada agente solo puede escribir en sus rutas (el implementador no toca tests, specs ni puertas).
- Hook `budget.js`: presupuesto y política de modelos.
- Ficheros de puerta `docs/trabajo/g2-*.ok`: sin G2 no se implementa nada.
- Revisión independiente con veredicto: **todas las historias fusionadas tienen un `revision-*.md` APROBADO**.
- **El bucle funcionó de verdad:** en US-37 el revisor emitió un RECHAZADO (commit `a0cb3b5`), el implementador lo corrigió y la revisión 2 fue APROBADO. El revisor hizo además una «prueba de rojo»: restauró el código anterior y comprobó que 3 tests fallaban (`docs/trabajo/revision-us-37-contratar-bono.md`).
- CI en GitHub: no se fusiona nada en rojo.

- **Excepción declarada:** US-26 (pantalla de devolución) entró en un ciclo comprimido por el corte de las 17:30, sin change de OpenSpec y sin revisor independiente (PR #92). Lo decimos nosotros antes de que lo pregunten.

## 5. Cambio de requisitos (45 s) · criterio D

Contadlo con honestidad (`cambios-requisitos.md`): CR1 entró por el flujo `/cambio`, hicimos el análisis de impacto (5 specs, 7 historias modificadas, 5 nuevas, 3 ficheros de test) y **no llegamos a implementarlo**. Lo que nos frenó fueron las dependencias: CR1 modifica la devolución, que estaba en PR. La arquitectura ya lo preveía (estados en un único módulo y reglas como validadores ordenados).

## 6. Demo (60 s) · criterio F

1. `npm test`: 383 en verde (363 de la API y 20 de la web).
2. `GET /api/estaciones` con disponibilidad y semáforo (US-2, US-3).
3. `GET /api/vehiculos?tipo=PATINETE&bateriaMin=20` (US-5, US-6).
4. Reserva y desbloqueo con un error de regla (`BATERIA_INSUFICIENTE`, US-17).
5. La interfaz en vivo (`npm run dev`): estaciones con semáforo (US-8), reservar y desbloquear (US-25) y devolver (US-26).

## 7. Eficiencia y lecciones (30 s) · criterio E

- 12,21 $ de 50 $ en la máquina de PC3. El libro no separa por persona ni por change: lo decimos como lección.
- Lecciones de `lecciones.md`, más una nueva: las puertas humanas son el cuello de botella, no los agentes.

## Equipo · criterio G

Cada persona dice qué agente o pieza diseñó (ver `docs/evidencias/propuestas/`, donde están las propuestas de cada rama personal).

## Preguntas probables del jurado

- *¿Por qué no Opus en todo?* Coste. Opus solo para la revisión final o tras dos fallos, y queda justificado.
- *¿Qué pasa si el revisor rechaza?* Máximo 2 vueltas y después decide una persona (`/ciclo`).
- *¿Cómo sabéis que los tests no se ajustaron al código?* Los escribe el probador antes del código, en un commit «tests en rojo», y el revisor comprueba con `git diff` que no cambiaron después de ese commit.
- *¿Por qué no está CR1?* Ver el punto 5: priorizamos tener en `main` las historias base que CR1 modifica.

## Comandos para refrescar las cifras

```
git pull origin main
gh issue list --label historia --state closed --limit 100 --json number --jq length
npm test 2>&1 | grep -E "Test Files|Tests "
node .claude/hooks/budget.js report | head -4
```
