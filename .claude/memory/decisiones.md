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
- 2026-12-03 · US-31/US-32 · calcularImporte (apps/api/src/domain/tarifas.ts) recibe los minutos ya redondeados por E2 y no redondea; devuelve céntimos enteros. Change solo de dominio; US-20 de E2 llamará a estas funciones · contrato acordado con PC2 (E2 US-20) · PC3
- 2026-12-03 · US-37 · Orden de validación de POST /api/usuarios/:id/bonos: forma (VALIDACION 422) → titular (NO_ES_TITULAR 409) → fecha (FECHA_NO_PERMITIDA 422) → solapamiento (BONO_YA_ACTIVO 409) · no revelar si otro usuario tiene bono; E3 no fija el orden · PC3 en G2
- 2026-12-03 · US-33 · bonoVigente(bonos, inicio) decide el bono por el día de inicio en Europe/Madrid (desde y hasta incluidos) y mapea BONO_* a BASICO/PLUS; PLUS en patinete = floor((base+1)/2) · E3 R2 y redondeo .5 hacia arriba en enteros · PC3 en G2
- 2026-12-03 · US-34/US-35 · calcularCargo({ tipo, minutos, bono, pagadoHoyCent, excedido }) → { importeCent, recargoCent, bonoAplicado }: importe tras bono y limitado a 600 − pagadoHoyCent; recargo 500 si excedido, aparte del tope (no mira los minutos; excedido lo decide E2 R12). pagadoEnDia(prestamos, fin) suma importeCent (sin recargo) de los préstamos con fin el mismo día natural en Europe/Madrid · ampliación del contrato con PC2 (E2 US-20 las llamará al devolver) · PC3

- 2026-12-03 · US-42/US-43 · reportarIncidencia valida en este orden: tipo (zod, VALIDACION 422) → R1 DESCRIPCION_INVALIDA 422 (antes del 404) → vehículo (404) → R2 TIPO_NO_APLICABLE 422 (necesita leer el vehículo). La descripción se recorta con trim y se cuenta en puntos de código Unicode; zod no valida `descripcion`, lo hace el dominio · D-5 y D-6 de E4, coherente con Q-5 de US-41 · <persona>

## Base común (CONFIRMADA 2026-12-02 por PC1)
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

## Pendientes de corregir
- 2026-12-02 · US-1 · Spec `catalogo-estaciones`: la frase "No requiere cabecera X-Usuario-Id más allá de la validación general" es ambigua; reformularla (la ruta pasa por el middleware común) · hallazgo baja 1 del revisor (`docs/trabajo/revision-us-1-listar-estaciones.md`) · corregir más adelante, a decisión de una persona
- 2026-12-02 · US-1 · Ningún test comprueba que `activa` no se expone ni la forma exacta `{id, nombre, capacidad}`; añadir un test (vía probador) · hallazgo baja 2 del revisor · corregir más adelante

- 2026-12-03 · US-41 · Hallazgo 1 del revisor: el id de incidencia se calcula con MAX(CAST(SUBSTR(id,4))) y depende de que todos sigan el patrón IN-NNN · baja, no es un defecto; mantener ese patrón en semillas y datos nuevos
- 2026-12-03 · US-41 · Hallazgo 2 del revisor: Q-5 (422 antes que 404) y Q-6 (sin comprobación de rol ni de estado del vehículo) no tenían test directo · Q-5 queda cubierto por los tests de US-42 y US-43; Q-6 sigue sin test, añadirlo (vía probador) cuando se toque el estado del vehículo en US-46

## Lecciones
- 2026-12-02 · US-1 · El implementador cerró sin escribir el contrato (`contrato-<id>.md`) ni su resumen (`impl-<id>.md`) y hubo que pedírselos; su ejemplo de contrato además no coincidía con la semilla (ST-01/10 en vez de ST-08/16) · el orquestador comprueba que existen las salidas prometidas y contrasta los ejemplos con la semilla · absorbido por el orquestador
- 2026-12-03 · US-14 · Cuando una regla ya la implementó una historia anterior (R2 en US-11/US-12), el change solo añade tests y los "tests en rojo" nacen en verde; se declara así en spec, revisión y PR en vez de forzar un rojo · el analista/orquestador debe avisar de estas historias de solo verificación en la spec · absorbido por el orquestador
- 2026-12-03 · US-24 · El revisor vio en `git diff main...HEAD` ficheros de US-14 porque la rama `main` local iba por detrás de `origin/main` · antes del revisor, pasarle `origin/main...HEAD` (tras `git fetch`) o el hash de los tests en rojo como inicio del diff · absorbido por el orquestador
- 2026-12-03 · US-20 · Historias que crean la ruta pero dejan sus validaciones a la historia siguiente (US-20 sin R7/R8/R9, que son US-21) dejan una ventana insegura: titular y estación sin validar · se abre el PR pero no se fusiona hasta que esté la siguiente, y la lista de validadores queda exportada vacía como punto de inserción · absorbido por el orquestador
- 2026-12-03 · US-21 · Un test marcador de una historia anterior (US-20 exigía `validadoresDevolver` vacía) se vuelve obsoleto al cumplir la siguiente · se pidió confirmación a la persona antes de modificarlo, el implementador cambió solo ese test y el revisor lo verificó expresamente · el probador debe evitar aserciones de marcador sobre listas que la siguiente historia va a rellenar · absorbido por el orquestador
- 2026-12-03 · US-22 · Al fusionar `origin/main` en una rama personal se cometió un merge con marcadores de conflicto (`<<<<<<<`) en las evidencias, pese a que la comprobación previa avisaba de que no eran solo-añadidos · se deshizo el commit local, se rehízo el merge región a región y se comprobó `grep -rl '^<<<<<<< '` antes del commit · antes de cualquier `git add` tras un conflicto, comprobar que no quedan marcadores; absorbido por el orquestador
- 2026-12-03 · US-23 · El CI falló en `npm run build` (error de tipos TS2339 en la API) aunque los tests pasaban y tanto el implementador como el revisor y el orquestador dieron el build por bueno: miraban solo la última línea de la salida, que es la de la web, y vitest no comprueba tipos · el build se verifica con el código de salida (`npm run build; echo EXIT=$?`) y revisando todo el log, nunca con `tail -1`; el implementador y el revisor deben informar del EXIT · absorbido por el orquestador
- 2026-12-03 · US-42/US-43 · El hand-back de un subagente es solo texto de modelo: antes de cada commit se verifica en disco `git status`, que ningún `*.test.ts` cambió desde el commit en rojo, build y suite completa · evita aceptar informes de "hecho" sin comprobar
- 2026-12-03 · US-23 · El delta de una historia repetía el nombre de un requisito que otra historia (US-24) ya había añadido a la spec principal, y `openspec validate` avisó de que el archivado lo rechazaría · se renombró el requisito del delta antes de G2 · el orquestador debe leer `openspec validate` con INFO incluidos y comprobar los nombres contra la spec principal al proponer; absorbido por el orquestador
- <qué falló, qué cambiamos, qué agente lo absorbió>
