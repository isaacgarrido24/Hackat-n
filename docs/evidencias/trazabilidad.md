# Trazabilidad · ejemplo completo

Cadena **épica → historia → criterio de aceptación → spec → test → código → commit → PR** para una historia real: **US-37 · Contratar un bono** (épica E3, issue #39). Todos los elementos están en el repo y se pueden abrir en el orden de la tabla.

## La cadena de US-37 · CA1

| # | Eslabón | Dónde | Qué dice |
|---|---|---|---|
| 1 | Épica | `docs/epicas/E3.md` · regla **R6** (línea 46) | `POST /usuarios/:id/bonos` con `{ tipo, desde }`; `hasta` = `desde` + 29 días; `desde` no puede ser anterior a hoy (`FECHA_NO_PERMITIDA`). Ejemplo «Bono ok»: u1 contrata `BONO_PLUS` desde el 1-dic → 201, `hasta` = 30-dic |
| 2 | Historia | `docs/trabajo/historias-E3.md` · **[US-37]** (línea 240), aprobada en **G1** · issue **#39** | «Como USUARIO quiero contratar un bono con `POST /api/usuarios/:id/bonos` para tener ventajas de tarifa durante 30 días» |
| 3 | Criterio | `historias-E3.md` · **CA1** (línea 248), `# Cubre R6 de E3` | Dado 1-dic-2026 09:10 y u1 sin bono · Cuando envía `{ "tipo": "PLUS", "desde": "2026-12-01" }` · Entonces 201 con `hasta = "2026-12-30"` |
| 4 | Spec | `openspec/specs/contratacion-bonos/spec.md` · *Requirement: Contratar un bono* · *Scenario: CA1* (líneas 9–12), aprobada en **G2** (`docs/trabajo/g2-us-37-contratar-bono.ok`) | El sistema SHALL responder 201 con `{ id, usuarioId, tipo, desde, hasta }`, `hasta` = `desde` + 29 días; «hoy» = reloj inyectable en Europe/Madrid |
| 5 | Test | `apps/api/src/routes/bonos.test.ts` · línea 14 · `it('[US-37] CA1 contratar un bono empezando hoy')` | Espera 201 y `{ usuarioId: 'u1', tipo: 'PLUS', desde: '2026-12-01', hasta: '2026-12-30' }` |
| 6 | Código | `apps/api/src/routes/bonos.ts` (línea 20, `router.post('/usuarios/:id/bonos')`) y `apps/api/src/domain/bonos.ts` (`calcularHasta`, `hoyMadrid`, `validarContratacion`) | Dominio en funciones puras con `now: Date` inyectado; zod solo para la forma |
| 7 | Commits | `ac1b193` tests en rojo → `7eef775` implementación → `f8d7072` tests en rojo (fechas fuera de rango) → `a0cb3b5` corrección → `cd54c4e` evidencias y change archivado | El test existe y falla **antes** que el código (orden probador → implementador) |
| 8 | Revisión | `docs/trabajo/revision-us-37-contratar-bono.md`, aceptada en **G3** | Revisión 1 RECHAZADO (500 con `desde` = 2026-13-01); revisión 2 APROBADO con evidencia de `npm test` 42/42 y `npm run build` |
| 9 | Entrega | PR **#41** (`Closes #39`) · change archivado en `openspec/changes/archive/2026-12-03-us-37-contratar-bono/` | Merge en `main` tras G4 con el CI en verde |

## Cobertura del resto de criterios de US-37

| Criterio (historia y spec) | Regla | Test en `bonos.test.ts` |
|---|---|---|
| CA1 contratar desde hoy | R6 | `[US-37] CA1 contratar un bono empezando hoy` · `[US-37] CA1 el bono contratado queda guardado en la tabla bonos` |
| CA2 `desde` anterior a hoy → 422 `FECHA_NO_PERMITIDA` | R6 | `[US-37] CA2 desde anterior a hoy -> 422 FECHA_NO_PERMITIDA` |
| CA3 solapado → 409 `BONO_YA_ACTIVO` | R7 | `[US-37] CA3 bono solapado con uno vigente -> 409 BONO_YA_ACTIVO` |
| CA4 empieza justo al acabar el anterior → 201 | R7 | `[US-37] CA4 bono que empieza justo después de acabar el anterior` |
| CA5 no titular → 409 `NO_ES_TITULAR` | R8 | `[US-37] CA5 solo el titular contrata su bono -> 409 NO_ES_TITULAR` |
| Orden de validación (decisión P5: forma → titular → fecha → solapamiento) | R6–R8 | `CA5 forma inválida antes que titular` · `CA5 titular antes que fecha` · `CA2 fecha antes que solapamiento` |
| Forma inválida → 422 `VALIDACION` | base común | `CA1 cuerpo con forma inválida` · `CA1 desde con fecha inexistente` · 3 casos de mes o día fuera de rango (`it.each`, añadidos tras la revisión 1) |
| Sin cabecera `X-Usuario-Id` → 409 `NO_ES_TITULAR` | R8 | `CA5 sin cabecera X-Usuario-Id -> 409 NO_ES_TITULAR y no crea bono` |

Total: **15 tests** de US-37, todos en verde (API 42/42).

## Puertas humanas en esta cadena

| Puerta | Evidencia | Qué decidió la persona |
|---|---|---|
| G1 historias | `historias-E3.md` con `ESTADO: APROBADO` (commit `b324143`, PR #42) | Una vuelta de cambios: 2 errores corregidos y 3 preguntas resueltas con la épica y `decisiones.md` |
| G2 spec | `docs/trabajo/g2-us-37-contratar-bono.ok` | Orden de validación P5 (forma → titular → fecha → solapamiento), para no revelar si otro usuario tiene bono |
| G3 QA | `revision-us-37-contratar-bono.md` | Aceptado tras 1 vuelta de corrección; `tasks.md` corregido para que no afirme tests unitarios inexistentes |
| G4 merge | PR #41 | Merge con el CI en verde |

## Resumen de E3 en `main` (PC3)

Todas siguen la misma cadena: historia aprobada en G1 → change de OpenSpec aprobado en G2 → tests en rojo → implementación → revisor independiente → G3 → change archivado → PR con `Closes` → merge con el CI en verde.

| Historia | Issue | Change archivado | Tests | Revisión | PR |
|---|---|---|---|---|---|
| US-37 · Contratar un bono | #39 | `2026-12-03-us-37-contratar-bono` | `apps/api/src/routes/bonos.test.ts`: 15 | APROBADO en la revisión 2 (1 vuelta) | #41 |
| US-31 · Importe de una bici | #33 | `2026-12-03-us-31-32-importe-viaje` | `apps/api/src/domain/tarifas.test.ts`: 5 | APROBADO a la primera | #45 |
| US-32 · Importe de un patinete | #34 | (mismo change) | `tarifas.test.ts`: 3 | APROBADO a la primera | #45 |
| US-33 · Aplicar el bono vigente | #35 | `2026-12-03-us-33-aplicar-bono` | `tarifas.test.ts`: 8 (CA1–CA8) | APROBADO a la primera | #49 |
| US-34 · Tope diario | #36 | `2026-12-03-us-34-35-tope-recargo` | `apps/api/src/domain/tarifas-tope.test.ts`: 6 | APROBADO a la primera | #75 |
| US-35 · Recargo por exceso | #37 | (mismo change) | `tarifas-tope.test.ts`: 3 | APROBADO a la primera | #75 |

**Total E3:** 6 de 9 historias y 40 tests, todos con el id de la historia en el nombre (`[US-3x] CAk`). Pendientes: US-36 (bloqueo, sin empezar por tiempo), US-38 y US-39 (bloqueadas por P1: la épica no define la ruta ni el cuerpo de «Mi cuenta»).

**Contrato con E2:** US-31 a US-35 son funciones puras de dominio en `apps/api/src/domain/tarifas.ts` (`calcularImporte`, `bonoVigente`, `calcularCargo`, `pagadoEnDia`). Las acordamos con PC2 para que la devolución de E2 (US-20) las llame. El contrato está en `.claude/memory/decisiones.md` y en `openspec/specs/calculo-tarifas/spec.md`.

## Limitaciones conocidas

- `calcularCargo` decide el recargo solo con `excedido` (lo marca E2 R12). El código lo cumple, pero no hay test de que ignore los minutos (hallazgo de severidad baja en la revisión de US-34/35).

- Año extremo: con `desde` = `9999-12-31` el `hasta` sale con año extendido (`+010000-01`). La spec no limita el año; no da error 500. Se deja documentado.
- El marcador de G2 entró en el mismo commit que la implementación (`7eef775`), así que git no prueba por sí solo que la aprobación fuera anterior. La secuencia de puertas consta en el registro de la sesión.
