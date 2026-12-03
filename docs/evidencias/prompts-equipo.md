# Prompts del equipo (con modelo en cada paso)

Sustituye `<ÉPICA>`, `<RANGO>`, `<n>`, `<m>`, `<slug>`, `<CR>`, `<pieza>`.

| PC | `<ÉPICA>` | `<RANGO>` | Después |
|---|---|---|---|
| PC1 | E1 | 1–9 | integrar |
| PC2 | E2 | 11–29 | CR1 (61–79) |
| PC3 | E3 | 31–39 | evidencias |
| PC4 | E4 | 41–59 | CR2 (81–99) |

## Modelos: regla única

La sesión principal (la que orquesta y habla contigo) va **siempre en Sonnet**. Los subagentes llevan su modelo fijado en el frontmatter de `.claude/agents/*.md`: no lo sobrescribas al invocarlos.

| Quién | Modelo | Por qué |
|---|---|---|
| Sesión principal (`/ciclo`, `/cambio`, skills `openspec-*`, git) | **Sonnet** | orquesta y redacta specs |
| `analista-requisitos` | **Sonnet** | razona reglas R# y casos límite |
| `publicador-historias` | **Haiku** | mecánico, sin juicio |
| `probador` | **Sonnet** | traduce criterios a tests |
| `implementador` | **Sonnet** | código |
| `revisor-independiente` | **Opus** | validador: última barrera antes de G3 |
| `escribano` | **Haiku** | redacción mecánica |
| Prompt 6 (solo lectura) | **Haiku** | resumen de estado |

Antes de cada prompt: `/clear` y `/model sonnet` (`/model haiku` solo para el prompt 6). Opus solo lo usa el revisor; nunca lo pongas en la sesión principal. Si un subagente falla dos veces, para y pregunta: no subas de modelo por tu cuenta.

## Reglas de todos los prompts

1. Un prompt, una sesión. `/clear` entre prompts.
2. Pasa a los subagentes **rutas**, no contenido. No hagas tú el trabajo de un subagente.
3. Commits **sin** línea `Co-Authored-By`, siempre.
4. Si la spec o el contrato no dicen algo, pregunta: no lo inventes.
5. Si una prueba falla, enseña la salida real. No cambies un test para que pase.
6. Máximo 2 vueltas por bucle de corrección.
7. Mira la statusline. A los **35 $** acumulados: para y avisa al equipo. Por encima del 90 % no lances subagentes sin confirmación.
8. Nunca toques `.claude/settings*.json`, `.claude/hooks/` ni `.github/workflows/` (salvo que el prompt lo diga).
9. Nada de push, PR ni merge sin confirmación explícita.

## Cómo responder en las puertas

- **G1 y G2:** `aprobado`, o `cambios: <qué regla y qué debería decir>`.
- **G3:** `aceptado`, o `rechazado: <criterio y motivo>`.
- **G4:** confirma solo tras leer el diff y con el CI en verde.

Lee el fichero antes de aprobar. Si apruebas por inercia, el error se cuela y las puertas dejan de valer ante el jurado.

---

## 1 · Base común (solo PC1, la primera)

> **Modelo:** sesión Sonnet. Subagentes: `implementador` Sonnet, `revisor-independiente` Opus.

```
Lee .claude/commands/ciclo.md y ejecuta SOLO el paso 4b. No hagas historias todavía.

Antes de empezar: git fetch y rama base-comun desde origin/main.
Aplica la sección "Base común" de .claude/memory/decisiones.md. Si sigue como PROPUESTA,
enséñamela y espera mi confirmación.

Alcance: tablas de E0 a E4, TODOS los datos semilla de E0-E4 (usuarios, bonos, los préstamos
excedidos de u3, la incidencia de B-060) y reloj inyectable. Sin endpoints de negocio y sin CR1/CR2.

Modelos: tú (sesión) en Sonnet; implementador en modo andamiaje (Sonnet); revisor-independiente (Opus).
No sobrescribas el modelo de ningún subagente.

Terminado significa: npm install, npm run build, npm test, npm run seed y npm run dev comprobados,
con su salida real.
Haz commit ANTES del revisor, para que git diff main...HEAD no salga vacío. Sin Co-Authored-By en ningún commit.
Para en G2, G3 y antes del push. Al final, dime qué ficheros e interfaces usarán las otras épicas
y el coste (node .claude/hooks/budget.js report).
```

## 2 · Historias (todos; PC1 cuando acabe la base)

> **Modelo:** sesión Sonnet. Subagentes: `analista-requisitos` Sonnet, `publicador-historias` Haiku.

```
Lee .claude/commands/ciclo.md y ejecútalo con <ÉPICA>, SOLO pasos 0 a 4. NO ejecutes el 4b ni el 5,
aunque no exista apps/.

Antes de empezar: git fetch y rama historias-<ÉPICA> desde origin/main.
Si docs/epicas/<ÉPICA>.md ya existe, no lo vuelvas a descargar.
Dile al analista que numere SOLO dentro de US-<RANGO>, aunque no vea borradores anteriores.

Modelos: tú en Sonnet; analista Sonnet; publicador Haiku. No los sobrescribas.

Para en G1 con: lista de historias, dependencias, preguntas abiertas y reglas sin cubrir.
Tras publicar los issues, haz commit de docs/trabajo/ (sin Co-Authored-By) y propón push y PR, sin Closes.
Al acabar: 3 líneas con historias publicadas, issues creados y coste.
```

## 3 · Una historia (repetir, con /clear entre una y otra)

> **Modelo:** sesión Sonnet. Subagentes: `probador` Sonnet, `implementador` Sonnet, `revisor-independiente` Opus, `escribano` Haiku.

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

**Si es parte de un CR**, añade: `Es parte de <CR>: usa deltas MODIFIED y actualiza los tests afectados antes del código.`

## 4 · Cambio de requisitos (PC2 con CR1; PC4 con CR2)

> **Modelo:** sesión Sonnet. Subagentes: `analista-requisitos` Sonnet (modo CR), `publicador-historias` Haiku.

```
/cambio <CR>

Condiciones: rama historias-<CR> desde origin/main. Las specs de las épicas que cambia deben estar
archivadas en openspec/specs/; si no lo están, dímelo y para. CR2 necesita CR1 y E4 en main.

Modelos: tú en Sonnet; analista Sonnet; publicador Haiku. No los sobrescribas.

Guarda el CR íntegro. Nuevas historias SOLO en US-<RANGO>.
Haz solo hasta publicar las historias. Las historias modificadas que ya tengan issue: enséñame
el cambio y propón gh issue edit; no las dupliques.
Después haremos cada historia en otra sesión, con el prompt 3 (con la frase de CR).
Anota qué specs y tests han cambiado y el coste real.
```

## 5 · Mejorar tu agente (una vez por persona)

> **Modelo:** sesión Sonnet. No uses Opus para esto. Si el hueco es el propio `revisor-independiente`, el agente seguirá en Opus: no lo cambies.

```
Rama sistema-<pieza> desde origin/main. Lee .claude/agents/<pieza>.md y
.claude/commands/ciclo.md. Arregla SOLO esto: <hueco de tu fila del reparto>.

Cambio mínimo. No cambies el campo model del frontmatter (política: analista, probador,
implementador Sonnet; publicador y escribano Haiku; revisor Opus).
No toques .claude/settings*.json, .claude/hooks/ ni .github/workflows/.
Enséñame el diff y espera mi OK antes del commit (sin Co-Authored-By).
```

PC1 cambia `<pieza>` por `.claude/commands/ciclo.md`, que no es un agente, y debe hacerlo antes de que arranquen las historias. Los demás, antes de usar su pieza.

## 6 · Si se pierde o vas a cambiar de persona

> **Modelo:** `/model haiku` (solo lectura). Si el estado es ambiguo, repite en Sonnet.

```
No cambies nada. Con git status, git log y los ficheros de docs/trabajo/ y openspec/changes/, dime:
qué US está en curso, en qué paso de ciclo.md, qué puerta falta, qué está comprobado y qué no,
y cuál es el siguiente paso.
```

---

Estos prompts suplen a mano dos huecos de `/ciclo`: la rama base y el commit antes del revisor. Probad el 1 y una sola historia de E1 antes de lanzar las demás.
