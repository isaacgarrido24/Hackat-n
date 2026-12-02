#!/usr/bin/env python3
"""Genera esquema-sistema-agentes.drawio (3 páginas) a partir de coordenadas fijas."""
import sys
from xml.sax.saxutils import escape

OUT = sys.argv[1]

ST = {
    "sonnet": "rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=11;",
    "haiku": "rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=11;",
    "orq": "rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#1f4e79;strokeWidth=2;dashed=1;fontSize=11;",
    "script": "shape=process;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontSize=11;size=0.08;",
    "gate": "rhombus;whiteSpace=wrap;html=1;fillColor=#ffe6cc;strokeColor=#d79b00;fontSize=10;fontStyle=1;",
    "human": "rounded=1;whiteSpace=wrap;html=1;fillColor=#ffe6cc;strokeColor=#d79b00;fontSize=11;",
    "doc": "shape=note;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=10;size=12;align=left;spacingLeft=6;",
    "ext": "shape=cylinder3;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;fontSize=11;size=10;",
    "cloud": "ellipse;shape=cloud;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;fontSize=11;",
    "lane": "rounded=0;whiteSpace=wrap;html=1;fillColor=#fbfbfb;strokeColor=#bbbbbb;verticalAlign=top;align=left;spacingLeft=12;spacingTop=6;fontSize=16;fontStyle=1;",
    "title": "text;html=1;fontSize=22;fontStyle=1;align=left;verticalAlign=middle;",
    "note": "text;html=1;fontSize=11;align=left;verticalAlign=top;whiteSpace=wrap;",
    "card": "rounded=1;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacingLeft=10;spacingTop=6;spacingRight=8;fontSize=11;arcSize=4;",
    "tree": "rounded=0;whiteSpace=wrap;html=0;align=left;verticalAlign=top;fontFamily=Courier New;fontSize=11;spacingLeft=10;spacingTop=8;fillColor=#ffffff;strokeColor=#999999;",
    "flow": "edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeWidth=2;strokeColor=#333333;fontSize=10;",
    "data": "edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=open;dashed=1;strokeColor=#8c8c8c;fontSize=9;fontColor=#555555;",
    "loop": "edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeWidth=2;dashed=1;strokeColor=#b85450;fontColor=#b85450;fontSize=10;",
}


class Page:
    def __init__(self, name, pid):
        self.name, self.pid, self.cells, self.n = name, pid, [], 0

    def _id(self):
        self.n += 1
        return f"{self.pid}-{self.n}"

    def node(self, style, x, y, w, h, label, html=True):
        cid = self._id()
        val = escape(label.replace("\n", "<br>") if html else label, {'"': "&quot;", "\n": "&#xa;"})
        self.cells.append(
            f'<mxCell id="{cid}" value="{val}" style="{ST[style]}" vertex="1" parent="1">'
            f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>')
        return cid

    def edge(self, style, s, t, label="", extra=""):
        cid = self._id()
        val = escape(label, {'"': "&quot;"})
        self.cells.append(
            f'<mxCell id="{cid}" value="{val}" style="{ST[style]}{extra}" edge="1" parent="1" source="{s}" target="{t}">'
            f'<mxGeometry relative="1" as="geometry"/></mxCell>')

    def xml(self):
        body = "".join(self.cells)
        return (f'<diagram id="{self.pid}" name="{escape(self.name)}"><mxGraphModel dx="1600" dy="1000" grid="1" '
                f'gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" '
                f'pageWidth="1950" pageHeight="1500" math="0" shadow="0"><root><mxCell id="0"/>'
                f'<mxCell id="1" parent="0"/>{body}</root></mxGraphModel></diagram>')


# ───────────────────────── Página 1: flujo ─────────────────────────
p = Page("1 · Flujo de datos", "p1")
p.node("title", 20, 5, 1400, 40, "Sistema de agentes BiciCampus · flujo de datos y rutas finales (ejemplo real: E2 R5 → US-14 → CR1)")

AW, AH = 160, 70   # actor
DW, DH = 190, 80   # documento
GW, GH = 130, 90   # puerta

# Lane 1 /epica
p.node("lane", 10, 55, 1900, 310, "/epica E2   ·   requisitos y planificación")
wiki = p.node("ext", 30, 100, 160, 90, "<b>docs/epicas/</b> en main\nE0–E5, CR1 (ya en el repo)\nCR2: wiki, día 2 18:15")
fetch = p.node("orq", 230, 110, AW, AH, "<b>Orquestador</b> · Sonnet\n/epica E2\n(lee del repo)")
a_ep = p.node("doc", 215, 250, DW, DH, "<b>docs/epicas/E2.md</b>\nR1–R12, 9 códigos,\n15 ejemplos con reloj 1-dic 09:10")
an1 = p.node("script", 450, 110, AW, AH, "<b>extraer-reglas.mjs</b>\nscript · 0 tokens")
a_re = p.node("doc", 435, 250, DW, DH, "<b>docs/epicas/indice-reglas.md</b>\nE2-R5 BATERIA_INSUFICIENTE\nE2-EJ «Batería» P-018 19 %")
g0 = p.node("gate", 665, 100, GW, GH, "G0\ncódigo a código\ncontra la wiki")
an2 = p.node("sonnet", 850, 110, AW, AH, "<b>analista</b> · Sonnet\nhistorias: 1 CA por fila\nde ejemplo y por regla")
a_bo = p.node("doc", 835, 250, DW, DH, "<b>docs/historias/E2-01…04.md</b>\nborradores: rol, CA1…CAn,\nreglas, S/M/L, dependencias")
g1 = p.node("gate", 1070, 100, GW, GH, "G1\nhistorias,\nprioridad, estimación")
pub = p.node("script", 1255, 110, AW, AH, "<b>publicar-historias.mjs</b>\nscript · 0 tokens")
a_us = p.node("doc", 1240, 250, DW, DH, "<b>docs/historias/US-12…15.md</b>\ngit mv + ids reescritos\nDepende de #12")
gh = p.node("ext", 1480, 95, 170, 105, "<b>GitHub Issues</b> (pizarra)\n#12–#15 [US-n]\nestado:listo · prioridad:* · estimacion:*")
glos = p.node("doc", 1690, 250, 190, 80, "<b>.claude/memory/glosario.md</b>\nlo leen analista y probador")
p.edge("data", wiki, fetch, "texto")
p.edge("flow", fetch, an1)
p.edge("data", fetch, a_ep, "escribe")
p.edge("data", a_ep, an1, "lee", "exitX=1;exitY=0.3;entryX=0.25;entryY=1;")
p.edge("data", an1, a_re, "escribe")
p.edge("flow", an1, g0)
p.edge("data", a_re, g0, "se comprueba")
p.edge("flow", g0, an2, "OK")
p.edge("data", an2, a_bo, "escribe")
p.edge("flow", an2, g1)
p.edge("data", a_bo, g1, "revisa")
p.edge("flow", g1, pub, "aprobado")
p.edge("data", pub, a_us, "renombra")
p.edge("flow", pub, gh, "gh issue create")
p.edge("data", glos, an2, "lee", "exitX=0.5;exitY=0;entryX=0.5;entryY=0;")

# Lane 2 /historia
p.node("lane", 10, 385, 1900, 610, "/historia US-14   ·   spec → tests → código → revisión → main   (una sesión de claude por historia)")
h_is = p.node("ext", 30, 430, 160, 90, "<b>Issue #14</b>\nestado:listo\nasignado a ti")
h_st = p.node("script", 230, 440, AW, AH, "<b>estado.mjs</b> → en-curso\nrama us-14-desbloquear\ndesde main")
h_pr = p.node("orq", 430, 440, AW, AH, "<b>Orquestador</b> · Sonnet\nskill openspec-propose\n+ openspec validate")
a_ch = p.node("doc", 400, 570, 220, 100, "<b>openspec/changes/us-14-desbloquear/</b>\nproposal.md · tasks.md\ndesign.md § Interfaz\nspecs/alquiler/spec.md\nScenario: [US-14] CA2 …")
g2 = p.node("gate", 650, 430, GW, GH, "G2\nspec +\ninterfaz")
h_pb = p.node("sonnet", 830, 440, AW, AH, "<b>probador</b> · Sonnet\nhook solo-tests.js")
a_ts = p.node("doc", 810, 570, 210, 100, "<b>apps/api/test/</b>\n<b>us-14-desbloquear.test.ts</b>\n[US-14] CA2 P-018 19 % → 409\n[US-14] CA3 P-017 20 % → 201")
h_rd = p.node("script", 1050, 440, AW, AH, "<b>vitest run → ROJO</b>\npor aserción, no sintaxis")
h_im = p.node("sonnet", 1250, 440, AW, AH, "<b>implementador</b> · Sonnet\nhook proteger-tests.js\nskill openspec-apply")
a_cd = p.node("doc", 1230, 570, 230, 110, "<b>apps/api/src/domain/bateria.ts</b>\napps/api/src/rutas/alquiler.ts\napps/api/src/db/migraciones/14-us-14.sql\napps/web/src/… (si aplica)\ntasks.md [x]")
h_gr = p.node("script", 1490, 440, AW, AH, "<b>vitest verde · tsc</b>\ngit diff sin tests")
base = p.node("doc", 1690, 430, 200, 110, "<b>Base común (P3, día 0)</b>\ncreateApp({ db, now })\nreloj 1-dic-2026 09:10 Madrid\nX-Usuario-Id · 409/422/404\nvalidadores ordenados · seed")

h_rv = p.node("sonnet", 230, 760, AW, AH, "<b>revisor</b> · Sonnet\ncontexto limpio\nsin Edit/Write")
a_rv = p.node("doc", 215, 880, DW, DH, "<b>docs/revisiones/US-14-r1.md</b>\nAPROBADO | CAMBIOS\ncobertura CA → test")
g3 = p.node("gate", 440, 750, GW, GH, "G3\naceptar\nveredicto")
h_ar = p.node("orq", 620, 760, AW, AH, "<b>Orquestador</b>\nopenspec archive\ntrazabilidad --historia")
a_sp = p.node("doc", 520, 880, 190, DH, "<b>openspec/specs/alquiler/spec.md</b>\nopenspec/changes/archive/…")
a_tr = p.node("doc", 720, 880, 200, DH, "<b>docs/evidencias/</b>\n<b>trazabilidad-auto.md</b>\nE2-R5→US-14→CA2→test")
h_qa = p.node("script", 830, 760, 150, AH, "<b>estado.mjs</b> → qa")
h_es = p.node("haiku", 1020, 760, AW, AH, "<b>escribano</b> · Haiku\nregistro + cuerpo PR")
a_rg = p.node("doc", 960, 880, 200, DH, "<b>docs/evidencias/registro.md</b>\nUS · vueltas · veredicto · coste\n(budget.js report)")
a_le = p.node("doc", 1170, 880, 190, DH, "<b>.claude/memory/lecciones.md</b>\nsi hubo bloqueo o 2 vueltas")
h_pp = p.node("human", 1220, 760, AW, AH, "<b>Persona</b>\ngit push + gh pr create\nCloses #14")
h_mg = p.node("human", 1420, 760, AW, AH, "<b>Otra persona</b>\nrevisa el PR y fusiona\n(CI verde)")
h_mn = p.node("ext", 1620, 745, 170, 100, "<b>main</b>\nissue #14 cerrado\n/estado → estado:hecho")

p.edge("flow", h_is, h_st)
p.edge("flow", h_st, h_pr)
p.edge("data", h_pr, a_ch, "escribe")
p.edge("flow", h_pr, g2)
p.edge("data", a_ch, g2, "revisa")
p.edge("flow", g2, h_pb, "OK")
p.edge("data", a_ch, h_pb, "lee", "exitX=1;exitY=0.3;entryX=0;entryY=0.75;")
p.edge("data", h_pb, a_ts, "escribe")
p.edge("flow", h_pb, h_rd)
p.edge("flow", h_rd, h_im)
p.edge("data", a_ts, h_im, "lee (no edita)", "exitX=1;exitY=0.3;entryX=0;entryY=0.75;")
p.edge("data", h_im, a_cd, "escribe")
p.edge("flow", h_im, h_gr)
p.edge("data", base, h_pb, "usa", "exitX=0.5;exitY=0;entryX=0.5;entryY=0;")
p.edge("flow", h_gr, h_rv, "", "exitX=0.5;exitY=1;entryX=0.5;entryY=0;")
p.edge("data", h_rv, a_rv, "devuelve")
p.edge("loop", h_rv, h_im, "CAMBIOS · máx. 2 vueltas", "exitX=1;exitY=0.25;entryX=0.25;entryY=1;")
p.edge("flow", h_rv, g3)
p.edge("data", a_rv, g3, "lee")
p.edge("flow", g3, h_ar, "acepta")
p.edge("data", h_ar, a_sp, "consolida")
p.edge("data", h_ar, a_tr, "genera")
p.edge("flow", h_ar, h_qa)
p.edge("flow", h_qa, h_es)
p.edge("data", h_es, a_rg, "escribe")
p.edge("data", h_es, a_le, "propone")
p.edge("flow", h_es, h_pp)
p.edge("flow", h_pp, h_mg)
p.edge("flow", h_mg, h_mn)

# Lane 3 /cambio
p.node("lane", 10, 1015, 1900, 330, "/cambio CR1   ·   adaptabilidad (CR1 real: zonas y devolución libre de patinetes)")
c_wk = p.node("ext", 30, 1065, 160, 90, "<b>docs/epicas/CR1.md</b>\nya en el repo\n(oficial: día 2 17:45)")
c_fe = p.node("orq", 230, 1075, AW, AH, "<b>Orquestador</b> · Sonnet\n/cambio CR1\nextraer-reglas + G0")
a_cr = p.node("doc", 215, 1210, DW, 70, "<b>docs/epicas/CR1.md</b>")
l1 = p.node("haiku", 450, 1055, 150, 55, "<b>lector</b> · Haiku · specs")
l2 = p.node("haiku", 450, 1135, 150, 55, "<b>lector</b> · Haiku · tests")
l3 = p.node("haiku", 450, 1215, 150, 55, "<b>lector</b> · Haiku · código")
d1 = p.node("doc", 640, 1055, 230, 55, "<b>docs/cambios/CR1-impacto-specs.md</b>\nruta:línea · por qué")
d2 = p.node("doc", 640, 1135, 230, 55, "<b>docs/cambios/CR1-impacto-tests.md</b>")
d3 = p.node("doc", 640, 1215, 230, 55, "<b>docs/cambios/CR1-impacto-codigo.md</b>")
c_si = p.node("orq", 920, 1075, AW, AH, "<b>Orquestador</b> · Sonnet\nsíntesis")
a_im = p.node("doc", 905, 1210, DW, 70, "<b>docs/cambios/CR1-impacto.md</b>\ncatálogo E1 · devolver E2 · tarifas E3\n→ 4 historias")
gcr = p.node("gate", 1120, 1065, GW, GH, "G-CR\naprobar\nalcance")
c_an = p.node("sonnet", 1300, 1075, AW, AH, "<b>analista</b> · Sonnet\n4 historias nuevas")
a_31 = p.node("doc", 1280, 1210, 200, 80, "<b>docs/historias/US-31…34.md</b>\nzonas · devolución libre\nFUERA_DE_ESTACION · recoger")
c_hi = p.node("orq", 1520, 1075, 170, AH, "<b>/historia US-31…34</b>\nchanges ADDED (zona, recoger)\ny MODIFIED (catálogo, devolver)")
a_ce = p.node("doc", 1510, 1210, 200, 80, "<b>docs/evidencias/</b>\n<b>cambios-requisitos.md</b>\nhoras, changes, coste")
p.edge("data", c_wk, c_fe, "texto")
p.edge("data", c_fe, a_cr, "escribe")
for l, d in ((l1, d1), (l2, d2), (l3, d3)):
    p.edge("flow", c_fe, l, "", "exitX=1;exitY=0.5;entryX=0;entryY=0.5;")
    p.edge("data", l, d, "escribe")
    p.edge("data", d, c_si, "", "exitX=1;exitY=0.5;entryX=0;entryY=0.5;")
p.edge("data", c_si, a_im, "escribe")
p.edge("flow", c_si, gcr)
p.edge("flow", gcr, c_an, "OK")
p.edge("data", c_an, a_31, "escribe")
p.edge("flow", c_an, c_hi)
p.edge("data", c_hi, a_ce, "registra")

# Leyenda
LY = 1370
p.node("note", 20, LY, 120, 30, "<b>Leyenda</b>")
p.node("orq", 20, LY + 35, 150, 45, "Orquestador\n(sesión principal)")
p.node("sonnet", 185, LY + 35, 120, 45, "Agente Sonnet")
p.node("haiku", 320, LY + 35, 120, 45, "Agente Haiku")
p.node("script", 455, LY + 35, 130, 45, "Script · 0 tokens")
p.node("gate", 600, LY + 25, 110, 65, "Puerta\nhumana")
p.node("human", 725, LY + 35, 120, 45, "Acción humana")
p.node("doc", 860, LY + 35, 140, 45, "Fichero (ruta final)")
p.node("ext", 1015, LY + 30, 120, 55, "GitHub / main")
p.node("cloud", 1150, LY + 30, 120, 55, "Wiki externa")
p.node("note", 1290, LY + 30, 600, 70,
       "<b>Flecha negra</b> = control (qué se ejecuta después) · <b>gris discontinua</b> = datos (lee / escribe un fichero) · "
       "<b>roja</b> = bucle de corrección con tope.\nLos agentes se pasan <b>rutas</b>, nunca contenido pegado.")

# ───────────────────────── Página 2: agentes ─────────────────────────
q = Page("2 · Agentes: tamaño y contexto", "p2")
q.node("title", 20, 5, 1600, 40, "Ficha de cada pieza · qué entra en su contexto, qué escribe y cuánto pesa")
q.node("note", 20, 45, 1880, 40,
       "<b>Contexto</b> = lo que se carga en la ventana del agente. <b>Tamaño</b> = tokens de contexto típicos por ejecución y coste orientativo "
       "(precios de los hints: Sonnet 2/10 $, Haiku 0,10/0,50 $ por millón). <b>Son estimaciones: medir con US-1</b> y corregir en docs/evidencias/coste.md.")

CARDS = [
    ("orq", "Orquestador · sesión principal · Sonnet",
     "<b>Definido en:</b> .claude/commands/{epica,historia,cambio,estado}.md<br>"
     "<b>Hace:</b> lanza agentes, ejecuta scripts y comprobaciones, abre las puertas (AskUserQuestion)<br>"
     "<b>Contexto:</b> el comando + rutas + informes de 4 líneas de cada agente. Nunca el código completo.<br>"
     "<b>Regla:</b> una sesión nueva de claude por historia (aísla contexto y coste)<br>"
     "<b>Tamaño:</b> crece de ~10k a ~40–60k tokens a lo largo de la historia<br>"
     "<b>Coste:</b> ~0,5–1 $ por historia"),
    ("sonnet", "analista · Sonnet",
     "<b>Fichero:</b> .claude/agents/analista.md<br>"
     "<b>Herramientas:</b> Read, Grep, Glob, Write<br>"
     "<b>Hook:</b> solo escribe en docs/historias/ · 1 CA por fila de ejemplo y por regla<br>"
     "<b>Lee:</b> docs/epicas/E0.md, En.md (o CRn.md), indice-reglas.md, glosario.md<br>"
     "<b>Escribe:</b> docs/historias/En-xx.md (≈ 4–6 historias por épica)<br>"
     "<b>Tamaño:</b> ~15–30k tokens · 1 ejecución por épica y por CR<br>"
     "<b>Coste:</b> ~0,3–0,8 $ por épica · diseña P1"),
    ("sonnet", "probador · Sonnet",
     "<b>Fichero:</b> .claude/agents/probador.md<br>"
     "<b>Herramientas:</b> Read, Grep, Glob, Write, Edit, Bash<br>"
     "<b>Hook:</b> solo-tests.js → solo *.test.ts(x) y apps/*/test/**<br>"
     "<b>Lee:</b> docs/historias/US-n.md, openspec/changes/us-n-*/ (specs, design § Interfaz), apps/api/test/contexto.ts, glosario<br>"
     "<b>Escribe:</b> apps/api/test/us-n-*.test.ts · un test por CA, [US-n] CAk<br>"
     "<b>Tamaño:</b> ~15–25k tokens<br>"
     "<b>Coste:</b> ~0,2–0,6 $ por historia · diseña P2"),
    ("sonnet", "implementador · Sonnet · el más grande",
     "<b>Fichero:</b> .claude/agents/implementador.md · maxTurns 40<br>"
     "<b>Herramientas:</b> Read, Grep, Glob, Write, Edit, Bash · skill openspec-apply-change<br>"
     "<b>Hook:</b> proteger-tests.js → no toca tests ni openspec/ (salvo su tasks.md)<br>"
     "<b>Lee:</b> historia, change completo, tests, base común, y en la vuelta 2 docs/revisiones/US-n-r1.md<br>"
     "<b>Escribe:</b> apps/api/src/**, apps/web/src/**, migraciones, tasks.md [x]<br>"
     "<b>Tamaño:</b> ~40–80k tokens, muchas vueltas de herramientas<br>"
     "<b>Coste:</b> ~1–3 $ por historia · diseña P3"),
    ("sonnet", "revisor · Sonnet (Opus en la auditoría final)",
     "<b>Fichero:</b> .claude/agents/revisor.md<br>"
     "<b>Herramientas:</b> Read, Grep, Glob, Bash · disallowedTools: Edit, Write<br>"
     "<b>Contexto limpio:</b> NO recibe la conversación del implementador<br>"
     "<b>Lee:</b> historia, change, git diff main...HEAD (tests + código), salida de vitest<br>"
     "<b>Devuelve:</b> veredicto → el orquestador lo guarda en docs/revisiones/US-n-rk.md<br>"
     "<b>Tamaño:</b> ~20–40k tokens · máx. 5 hallazgos, sin estilo<br>"
     "<b>Coste:</b> ~0,3–0,8 $ por vuelta · auditoría Opus ~2–4 $ una vez · diseña P4"),
    ("haiku", "escribano · Haiku",
     "<b>Fichero:</b> .claude/agents/escribano.md<br>"
     "<b>Herramientas:</b> Read, Glob, Bash, Edit<br>"
     "<b>Hook:</b> Bash solo budget.js report, gh issue list|view, npm run estado|traza<br>"
     "<b>Lee:</b> revisiones, historia, salida de budget.js report<br>"
     "<b>Escribe:</b> docs/evidencias/registro.md, .claude/memory/lecciones.md (propuesta), cuerpo del PR<br>"
     "<b>Tamaño:</b> ~5–10k tokens<br>"
     "<b>Coste:</b> &lt; 0,05 $ por historia · diseña P4"),
    ("haiku", "lector ×3 en paralelo · Haiku",
     "<b>Fichero:</b> .claude/agents/lector.md (una definición, 3 lanzamientos)<br>"
     "<b>Herramientas:</b> Read, Grep, Glob, Write (solo docs/cambios/)<br>"
     "<b>Lee:</b> docs/epicas/CRn.md + su área: openspec/specs/ · apps/**/test/ · apps/**/src/<br>"
     "<b>Escribe:</b> docs/cambios/CRn-impacto-{specs,tests,codigo}.md · ruta:línea y por qué, sin soluciones<br>"
     "<b>Tamaño:</b> ~20–40k tokens cada uno (lee mucho, escribe poco)<br>"
     "<b>Coste:</b> ~0,02–0,05 $ cada uno · diseña P1"),
    ("script", "Scripts y hooks · 0 tokens",
     "<b>packages/tools/extraer-reglas.mjs</b> · reglas, códigos y ejemplos (P1)<br><b>packages/tools/publicar-historias.mjs</b> · issues, git mv, ids (P1)<br>"
     "<b>packages/tools/estado.mjs</b> · etiquetas estado:* (P4)<br>"
     "<b>packages/tools/trazabilidad.mjs</b> · --historia bloquea, sin args informa (P2)<br>"
     "<b>.claude/agents/hooks/solo-tests.js</b> (P2)<br>"
     "<b>.claude/agents/hooks/proteger-tests.js</b> (P3)<br>"
     "<b>.claude/agents/hooks/escribano-bash.js</b> (P4)<br>"
     "<b>.claude/hooks/budget.js</b> · ya existe, no editable"),
]
CW, CH, GAP = 455, 300, 20
for i, (style, head, body) in enumerate(CARDS):
    x = 20 + (i % 4) * (CW + GAP)
    y = 100 + (i // 4) * (CH + GAP)
    q.node("card", x, y, CW, CH, f"<font style='font-size:14px'><b>{head}</b></font><br><br>{body}")
    # el estilo de card no tiene color: se añade aquí
    q.cells[-1] = q.cells[-1].replace(ST["card"], ST["card"] + {
        "orq": "fillColor=#dae8fc;strokeColor=#1f4e79;strokeWidth=2;dashed=1;",
        "sonnet": "fillColor=#dae8fc;strokeColor=#6c8ebf;",
        "haiku": "fillColor=#d5e8d4;strokeColor=#82b366;",
        "script": "fillColor=#f5f5f5;strokeColor=#666666;",
    }[style])

q.node("note", 20, 740, 1880, 90,
       "<b>Por historia (estimado):</b> 40–70 min y ~2–5 $ en Sonnet; el implementador es más de la mitad del coste. "
       "Una vuelta extra de revisión suma ~15 min y ~1 $.<br>"
       "<b>Por qué así:</b> lo determinista va a scripts (0 tokens y sin errores de modelo); Haiku solo para leer o redactar; "
       "Sonnet para requisitos, tests y código; Opus una sola vez, justificado en docs/evidencias/coste.md.")

# ───────────────────────── Página 3: estados y rutas ─────────────────────────
r = Page("3 · Pizarra y rutas finales", "p3")
r.node("title", 20, 5, 1600, 40, "Estados de cada historia en GitHub y mapa de rutas del repo")
states = [("estado:borrador", "docs/historias/E2-xx.md"), ("estado:listo", "tras G1 · issue creado"),
          ("estado:en-curso", "/historia · rama creada"), ("estado:qa", "tras G3 · PR abierto"),
          ("estado:hecho", "issue cerrado al fusionar")]
ids = []
for i, (s, d) in enumerate(states):
    ids.append(r.node("ext", 20 + i * 300, 70, 200, 80, f"<b>{s}</b>\n{d}"))
labels = ["G1 + publicar-historias", "estado.mjs", "estado.mjs", "merge (Closes #n) + /estado"]
for i in range(4):
    r.edge("flow", ids[i], ids[i + 1], labels[i])
bl = r.node("ext", 620, 200, 200, 70, "<b>estado:bloqueado</b>\ntope de vueltas, test discutido, dependencia")
r.edge("loop", ids[2], bl, "")
r.node("note", 900, 195, 1000, 80,
       "Solo los scripts cambian etiquetas. Cada persona se asigna el issue antes de /historia. "
       "/historia se niega si una dependencia (Depende de #n) no está cerrada.")

TREE = """Hackat-n/
├─ .claude/
│  ├─ agents/        analista.md  probador.md  implementador.md  revisor.md  escribano.md  lector.md
│  │  └─ hooks/      solo-tests.js  proteger-tests.js  escribano-bash.js
│  ├─ commands/      epica.md  historia.md  cambio.md  estado.md
│  ├─ memory/        decisiones.md  glosario.md  lecciones.md
│  ├─ skills/        openspec-*  (ya instaladas)
│  ├─ hooks/         budget.js  (de la organización, no editable)
│  └─ settings.json  (no editable)
├─ docs/
│  ├─ epicas/        E0.md … E5.md  CR1.md  CR2.md  indice-reglas.md
│  ├─ historias/     US-12.md … US-15.md  US-31.md
│  ├─ revisiones/    US-14-r1.md  US-14-r2.md
│  ├─ cambios/       CR1-impacto.md  CR1-impacto-{specs,tests,codigo}.md
│  ├─ pruebas/       bugs-sembrados.md
│  └─ evidencias/    sistema-agentes.md  trazabilidad.md  trazabilidad-auto.md  cambios-requisitos.md
│                    coste.md  coste-<persona>.md  lecciones.md  registro.md
├─ openspec/
│  ├─ config.yaml    (reglas: español, § Interfaz, Scenario [US-n] CAk)
│  ├─ changes/       us-14-desbloquear/{proposal.md, design.md, tasks.md, specs/}
│  │  └─ archive/    changes cerrados
│  └─ specs/         alquiler/spec.md  … (fuente de verdad)
├─ apps/
│  ├─ api/src/       app.ts  errores.ts  domain/{vehiculo,prestamo,tarifa}.ts  rutas/  db/seed/  db/migraciones/
│  ├─ api/test/      contexto.ts  us-14-desbloquear.test.ts
│  ├─ api/data/      bicicampus.db  (git-ignored)
│  └─ web/src/       React + Vite (puerto 5173, proxy /api → 3001)
├─ packages/tools/   extraer-reglas.mjs  publicar-historias.mjs  estado.mjs  trazabilidad.mjs
├─ CLAUDE.md         (se genera cuando haya código)
└─ PLAN-sistema-agentes.md"""
r.node("tree", 20, 310, 1100, 560, TREE, html=False)

r.node("card", 1150, 310, 750, 300,
       "<font style='font-size:14px'><b>Cadena de trazabilidad (un mismo id en todas partes)</b></font><br><br>"
       "<b>E2-R5</b> + ejemplo «Batería» en docs/epicas/indice-reglas.md<br>↓<br>"
       "<b>US-14 · CA2</b> en docs/historias/US-14.md = issue #14<br>↓<br>"
       "<b>Scenario: [US-14] CA2</b> en openspec/specs/alquiler/spec.md<br>↓<br>"
       "<b>it('[US-14] CA2 …')</b> en apps/api/test/us-14-desbloquear.test.ts<br>↓<br>"
       "<b>commit «US-14: …»</b> → PR «Closes #14» → main<br><br>"
       "trazabilidad.mjs recorre esta cadena y genera docs/evidencias/trazabilidad-auto.md")
r.cells[-1] = r.cells[-1].replace(ST["card"], ST["card"] + "fillColor=#fff2cc;strokeColor=#d6b656;")
r.node("card", 1150, 630, 750, 240,
       "<font style='font-size:14px'><b>Puertas humanas</b></font><br><br>"
       "<b>G0</b> épica íntegra: cada código y número contra la wiki<br>"
       "<b>G1</b> historias, prioridad y estimación<br>"
       "<b>G2</b> spec + § Interfaz antes de escribir tests<br>"
       "<b>G3</b> aceptar el veredicto del revisor<br>"
       "<b>G-CR</b> alcance del cambio de requisitos<br>"
       "<b>push / PR / merge</b> ya piden confirmación en settings.json; fusiona otra persona")
r.cells[-1] = r.cells[-1].replace(ST["card"], ST["card"] + "fillColor=#ffe6cc;strokeColor=#d79b00;")


# ───────────────────────── Página 4: qué varía por épica ─────────────────────────
v = Page("4 · Qué varía por épica", "p4")
v.node("title", 20, 5, 1800, 40, "El flujo es el mismo para todas las épicas; esto es lo que cambia en cada una")
v.node("note", 20, 45, 1880, 30,
       "Los rótulos de las páginas 1–3 usan E2 como ejemplo. Toda épica pasa por <b>/epica</b> y cada historia por <b>/historia</b>; "
       "los cambios de requisitos entran por <b>/cambio</b>.")
COLS = [("Épica", 170), ("Comando", 110), ("Formato de la épica", 330), ("Particularidad", 400),
        ("Efecto en el flujo", 470), ("Historias aprox.", 120), ("Depende de", 260)]
ROWS = [
    ("haiku", ["<b>E0</b> Contexto", "/epica", "Texto, tablas de roles y usuarios, glosario, RNF",
               "Sin reglas numeradas ni ejemplos", "<b>No genera historias</b>: alimenta glosario.md y la base común (§7.7)", "0", "—"]),
    ("sonnet", ["<b>E1</b> Estaciones y flota · S", "/epica", "Tabla de reglas <b>sin columna de código</b> · tabla de ejemplos · datos semilla",
                "Fuente de verdad de estaciones y flota; solo un 404 como error", "Primera historia incluye <b>seed E0+E1</b>; los CA comprueban cifras (docks, semáforo), no errores", "4", "—"]),
    ("sonnet", ["<b>E2</b> Préstamo y devolución · M", "/epica", "Tabla de reglas con códigos · 15 ejemplos con reloj 1-dic 09:10",
                "<b>Orden de validación</b> obligatorio · proceso de mantenimiento con reloj", "CA de «dos fallos a la vez»; historia para el endpoint de mantenimiento; R3 se mueve a E3", "5", "E1 · R3 → E3"]),
    ("sonnet", ["<b>E3</b> Tarifas y bonos · M", "/epica", "Tablas de tarifa y bono · reglas con códigos · ejemplos",
                "Casi todo es <b>cálculo</b> (céntimos, redondeos, tope por día de devolución)", "Más tests de <b>dominio</b> (funciones puras) que de API; recibe USUARIO_BLOQUEADO de E2", "6", "E2 (minutos, excedido)"]),
    ("sonnet", ["<b>E4</b> Incidencias y panel · M", "/epica", "Tablas de tipo/gravedad, reglas, KPI con fórmula · ejemplos",
                "<b>Roles</b> OPERARIO y GESTOR · ciclo de vida · panel de KPI", "Usa el middleware de roles; el panel necesita datos de E2 y E3; R7 toca la tarifa de E3", "5", "E2, E3"]),
    ("script", ["<b>E5</b> CSV · stretch", "/epica", "Reglas como <b>lista numerada</b> · <b>sin ejemplos</b>",
                "Solo si sobra tiempo; no puntúa más", "extraer-reglas debe leer listas; el analista escribe los CA sin ejemplos de la épica", "1", "E3"]),
    ("orq", ["<b>CR1</b> Zonas · M", "/cambio", "Tabla con columna «<b>Afecta a</b>» · ejemplos como <b>lista</b>",
             "<b>Modifica</b> E1, E2 y E3 · nuevo estado FUERA_DE_ESTACION · orden de validación ampliado", "Lectores ×3 → impacto → G-CR → historias nuevas → /historia con changes MODIFIED (specs ya en main)", "4", "E1, E2, E3 en main"]),
    ("orq", ["<b>CR2</b>", "/cambio", "Se publica el día 2 a las 18:15", "Desconocida", "Mismo camino que CR1; se descarga de la wiki", "?", "?"]),
]
FILL = {"haiku": "#d5e8d4", "sonnet": "#dae8fc", "script": "#f5f5f5", "orq": "#ffe6cc"}
y0, hh, rh = 95, 36, 78
x = 20
for name, w in COLS:
    v.node("card", x, y0, w, hh, f"<b>{name}</b>")
    v.cells[-1] = v.cells[-1].replace(ST["card"], ST["card"] + "fillColor=#333333;fontColor=#ffffff;verticalAlign=middle;arcSize=0;")
    x += w
for i, (kind, vals) in enumerate(ROWS):
    x, y = 20, y0 + hh + i * rh
    for (name, w), val in zip(COLS, vals):
        v.node("card", x, y, w, rh, val)
        v.cells[-1] = v.cells[-1].replace(ST["card"], ST["card"] + f"fillColor={FILL[kind] if name == 'Épica' else '#ffffff'};strokeColor=#999999;verticalAlign=middle;arcSize=0;")
        x += w
yb = y0 + hh + len(ROWS) * rh + 25
v.node("card", 20, yb, 920, 170,
       "<font style='font-size:14px'><b>Comprobaciones antes del día 1</b></font><br><br>"
       "1. <b>extraer-reglas.mjs</b> con las 7 épicas: tablas con código (E2–E4), sin código (E1), listas (E5, ejemplos de CR1).<br>"
       "2. El <b>probador</b> necesita instrucciones para la historia de interfaz (tests de React), no solo Supertest.<br>"
       "3. El <b>analista</b> debe mover reglas entre épicas cuando una depende de otra (E2 R3 → E3).")
v.cells[-1] = v.cells[-1].replace(ST["card"], ST["card"] + "fillColor=#fff2cc;strokeColor=#d6b656;")
v.node("card", 960, yb, 940, 170,
       "<font style='font-size:14px'><b>Para el pitch</b></font><br><br>"
       "Los ejemplos concretos (P-018, US-14) hacen el esquema legible, pero el sistema es una <b>plantilla</b>.<br>"
       "Enseñad una ejecución real con <b>otra épica</b> (p. ej. E4) para demostrar que no está hecho a medida de E2.<br>"
       "Total previsto: ~25 historias · ~23 h-persona · 50–125 $ de 200 $ (estimado, medir con la primera historia).")
v.cells[-1] = v.cells[-1].replace(ST["card"], ST["card"] + "fillColor=#dae8fc;strokeColor=#6c8ebf;")

with open(OUT, "w", encoding="utf-8") as f:
    f.write('<mxfile host="app.diagrams.net" type="device">' + p.xml() + q.xml() + r.xml() + v.xml() + "</mxfile>\n")
print("ok", OUT)
