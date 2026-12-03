# Reparto de las historias restantes de E2

Fecha: 2026-12-03. Plazo: solo cuenta lo que esté en `main` el día 3 a las 17:30. Fuente de las historias: `docs/trabajo/historias-E2.md`. Todas están publicadas como issues y asignadas.

## Quién hace qué

| PC | Persona (GitHub) | Historias (issue) | Capa |
|---|---|---|---|
| PC1 | Jorge (`jorgecanut`) | US-25 (#30), US-26 (#31) | web |
| PC3 | Isaac (`isaacgarrido24`) | US-18 (#23), US-19 (#24) | api |
| PC2 | Bogdan (`rUmaXHD`) | US-20 (#25, PR #79), US-21 (#26), US-22 (#27), US-23 (#28) | api |

Las historias de PC2 comparten `devolverVehiculo` en `apps/api/src/domain/prestamos.ts`, por eso van seguidas en una sola persona.

## Orden y dependencias

- **PC1:** empieza por **US-25** ya (usa los contratos de `docs/trabajo/contrato-us-11-*` a `contrato-us-17-*`; no existe `contrato-E2.md`). **US-26** espera a que estén en `main` el PR #79 (US-20) y el de US-21: Bogdan avisará. Su contrato saldrá en `docs/trabajo/contrato-us-20-devolver.md` y `contrato-us-21-validar-devolucion.md`.
- **PC3:** **US-18** primero y **US-19** después (US-19 comprueba el orden R1..R6 y necesita R6). US-18 amplía `POST /api/mantenimiento/ejecutar` (ya en `main`, contrato en `docs/trabajo/contrato-us-24-mantenimiento-excedidos.md`): no cambies el cuerpo actual `{ marcados: [...] }`; si necesitas devolver las reservas caducadas, decide en G2 si es un campo nuevo.
- **PC2:** US-21 está en curso; US-22 y US-23 salen después de fusionar US-20 y US-21. **No se fusiona #79 solo**: hasta US-21 la devolución no valida titular ni estación.

## Cómo empezar (cada uno, desde su ordenador)

1. `git fetch && git checkout main && git pull`.
2. Rama nueva desde `origin/main`: `git checkout -b us-<n>-<slug> origin/main`.
3. `/clear` y `/model sonnet` en Claude Code, y pega el prompt de abajo con tus datos.
4. Para en G2, G3 y G4 y responde `aprobado` / `aceptado` solo tras leer el fichero.
5. Antes del push: `git fetch && git merge origin/main`. Los ficheros de evidencias (`registro.md`, `coste.md`, `notas-version.md`, `trazabilidad-auto.md`) chocan siempre: **añade tu bloque al final y no reordenes lo existente**. Tras resolver, `npm test` y `npm run build`.
6. PR con `Closes #<issue>` y fusión solo con el CI en verde.

## Prompt (una historia por sesión)

```
Lee .claude/commands/ciclo.md y ejecuta los pasos 5 a 7 SOLO para US-<n> (issue #<m>).
Las historias y los issues ya existen: no relances analista ni publicador.

Antes de empezar: git fetch y rama us-<n>-<slug> desde origin/main. Comprueba que están en main
la base común y las dependencias de la historia; si falta algo, dímelo y para.

Modelos: tú en Sonnet (skills openspec-*). Probador Sonnet, implementador Sonnet,
revisor Opus, escribano Haiku. No sobrescribas el modelo de ningún subagente.

Pasa a los subagentes RUTAS, no contenido. No hagas tú el trabajo de un subagente.
Haz commit después del implementador y antes del revisor (sin Co-Authored-By).
Si las pruebas fallan, enséñame la salida real. No cambies un test para que pase.
Si la spec no dice algo, pregúntame: no lo inventes.
Para en G2, G3 y G4. Máximo 2 vueltas por bucle.
Al acabar: 5 líneas con estado, commits, pruebas y coste (node .claude/hooks/budget.js report).
```

Pasa al revisor `git diff origin/main...HEAD` tras un `git fetch`, no `main` local.

## Reglas que no cambian

- Commits sin línea `Co-Authored-By`. Nada de push, PR ni merge sin confirmación.
- No toques `.claude/settings*.json`, `.claude/hooks/` ni `.github/workflows/`.
- A los 35 $ acumulados, para y avisa al equipo.
