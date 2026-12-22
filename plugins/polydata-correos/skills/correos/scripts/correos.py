#!/usr/bin/env python3
"""Generador de correos HTML de Polydata para crear borradores en Gmail.

Solo usa la biblioteca estándar de Python.

Subcomandos
  render      datos.json -> borrador.json (para create_draft) + vista.html + adjuntos/
  ejemplo     imprime los datos de ejemplo de una categoría
  estilos     muestra los estilos disponibles y si hay uno bloqueado
  bloquear    fija el estilo oficial (lo usa quien mantiene el plugin)
  evaluacion  genera la página para que el equipo evalúe los estilos

Un correo = categoría (qué dice) x estilo (cómo se ve). Las categorías arman una lista
de bloques neutra (IR) y cada estilo sabe dibujar esos bloques en HTML de correo.
"""
import argparse, base64, hashlib, html, json, os, re, shutil, sys, time
from datetime import datetime
from pathlib import Path

for _s in (sys.stdout, sys.stderr):  # que los acentos salgan bien en la consola de Windows
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

HERE = Path(__file__).resolve().parent
SKILL = HERE.parent
ASSETS = SKILL / "assets"
CONFIG = SKILL / "config" / "estilo.json"
EJEMPLOS = SKILL / "ejemplos"

# ---------------------------------------------------------------- identidad
NAVY, CIELO, TURQ, MAG = "#0d2350", "#458cff", "#47ddd2", "#ff005a"
REY, VERDEAZUL, CARMESI = "#1755e0", "#009c9c", "#cc0040"
AQUA = TURQ  # turquesa fuerte (#47ddd2) para barras y cuadritos de acento en las propuestas; el equipo lo prefirió al aqua suave de la "y" del logo (#87dacf)
GRIS, LINEA, LINEA2, SUP, GRIS_CLARO = "#5b6478", "#d5dbe6", "#e3e7ef", "#f4f6fa", "#a9b1c1"
COLORES = {"cielo": CIELO, "turquesa": TURQ, "magenta": MAG, "rey": REY,
           "verdeazul": VERDEAZUL, "aqua": AQUA, "navy": NAVY, "gris": GRIS_CLARO, "carmesi": CARMESI}
EJE = {  # color por eje de cada módulo (identidad Polydata)
    "forecaster": "cielo", "buyer": "cielo", "producer": "cielo",
    "replenisher": "turquesa", "supplier": "turquesa", "router": "turquesa",
    "pricer": "magenta", "recommender": "magenta", "discounter": "magenta"}
MOD_DESC = {  # descripción corta de cada módulo: la misma que muestra el menú del PAIS
    "forecaster": "Predicción de demanda a largo plazo.",
    "producer": "Planeación y gestión de producción.",
    "buyer": "Programación de compras y suministros.",
    "replenisher": "Optimización de niveles de inventario.",
    "supplier": "Automatización de abastecimiento.",
    "router": "Agilización de rutas de reparto.",
    "pricer": "Maximización de rentabilidad y rotación.",
    "recommender": "Aceleración comercial con venta incremental y cruzada."}
EVENTOS = {  # etiqueta, fondo, texto
    "activacion": ("Activación", TURQ, NAVY), "ajuste": ("Ajuste", CIELO, "#ffffff"),
    "suspension": ("Suspensión", GRIS_CLARO, NAVY), "reactivacion": ("Reactivación", VERDEAZUL, "#ffffff"),
    "terminacion": ("Terminación", CARMESI, "#ffffff")}
FONT_H = "font-family:Bahnschrift,'Segoe UI',Arial,sans-serif"
FONT_B = "font-family:'Segoe UI',Arial,sans-serif"
ESTILOS = {}  # se llena al final: "A" -> clase

# ---------------------------------------------------------------- utilidades
def esc(t): return html.escape(str(t), quote=False)
def rich(t): return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", esc(t))
def plain(t): return re.sub(r"\*\*(.+?)\*\*", r"\1", str(t))
def col(c): return COLORES.get(c, c) if c else CIELO

ORDEN_IMG = ["polydata", "monograma"]
RUTA_IMG = {"polydata": "logos/polydata.png", "monograma": "logos/monograma-pd.png"}
MOD_INFO = json.loads((ASSETS / "modulos.json").read_text(encoding="utf-8"))

# False: logo de Polydata arriba y logo del módulo al final del título (dos imágenes; Gmail puede cruzarlas
# al enviar, ver references/gmail.md). True: una sola imagen "Polydata | módulo" en el encabezado.
ANCHO = 900  # px MÁXIMOS del cuerpo del correo (se ajusta al ancho de la ventana hasta este tope)
MARCA_UNICA = True
MARCAS = json.loads((ASSETS / "marcas.json").read_text(encoding="utf-8"))

NOMBRE_TEXTO = None  # nombre de un módulo propio (no es uno de los 9 del PAIS): sale como texto junto al logo de Polydata

def img_path(key):
    if key.startswith("marca:"): return ASSETS / f"marcas/pd-{key[6:]}.png"        # logo Polydata + módulo
    if key.startswith("marcamono:"): return ASSETS / f"marcas/mono-{key[10:]}.png"  # monograma + módulo
    return ASSETS / (f"modulos/{key[4:]}.png" if key.startswith("mod:") else RUTA_IMG[key])

def img_chica(key):
    """Versión chica (2-3 KB) de una marca, para mandarla como base64 si el cliente no deja pasar la referencia sha256."""
    if key.startswith("marca:"): p = ASSETS / f"marcas_chicas/pd-{key[6:]}.png"
    elif key.startswith("marcamono:"): p = ASSETS / f"marcas_chicas/mono-{key[10:]}.png"
    elif key in ("polydata", "monograma"): p = ASSETS / f"marcas_chicas/{key}.png"
    else: return None
    return p if p.exists() else None

def marca_img(slug, mono=False, escala=1.0):
    """Una sola imagen con el logo de Polydata (o el monograma) y el logo del módulo."""
    m = MARCAS[("mono-" if mono else "pd-") + slug]
    return IMG(("marcamono:" if mono else "marca:") + slug, round(m["w"] * escala), round(m["h"] * escala),
               f"polydata {slug}", "display:block;border:0")

def marca_texto(mono=False, claro=False):
    """Para un módulo propio (sin logo): logo de Polydata (o el monograma) + línea + el nombre como texto."""
    base = IMG("monograma", 38, 38, "pd") if mono else IMG("polydata", 112, 25, "polydata")
    linea = "#4a6090" if mono else "#d5dbe6"
    color = TURQ if claro else VERDEAZUL
    return tabla_pres(f'<tr><td valign="middle">{base}</td>'
                      f'<td valign="middle" style="padding-left:12px"><div style="border-left:1px solid {linea};padding-left:12px;'
                      f'font-size:17px;line-height:1.2;font-weight:bold;color:{color};{FONT_H}">{esc(NOMBRE_TEXTO)}</div></td></tr>')

def IMG(key, w, h, alt, style="display:block;border:0"):
    return (f'<img src="{{{{img:{key}}}}}" alt="{esc(alt)}" width="{w}" height="{h}" '
            f'style="width:{w}px;height:{h}px;{style}">')

def mod_img(slug, alto_ref, key_style="display:inline-block;border:0;vertical-align:-4px"):
    """Wordmark del módulo; alto_ref = alto en px de un nombre con ascendentes/descendentes (471 px en origen)."""
    i = MOD_INFO[slug]; k = alto_ref / 471
    return IMG(f"mod:{slug}", round(i["w"] * k), round(i["h"] * k), slug, key_style)

ACENTO_TXT = {"cielo": REY, "turquesa": VERDEAZUL, "magenta": CARMESI}  # versión con contraste para texto

def mod_txt(slug, px, extra=""):
    """Nombre del módulo en texto (sin imagen) con el color de su eje."""
    c = ACENTO_TXT.get(EJE.get(slug, "turquesa"), VERDEAZUL)
    return f'<span style="color:{c};font-weight:bold;{extra}">{esc(slug)}</span>'

def sp(px):
    """Espacio vertical con alto fijo: Outlook de escritorio ignora los margin de las tablas."""
    return f'<div style="height:{px}px;line-height:{px}px;font-size:0">&nbsp;</div>'

def marca_pie():
    """Pie sin marca: el monograma era una imagen extra y cada imagen extra se puede cruzar al enviar."""
    return ""

def tabla_pres(inner, style=""):
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="{style}">'
            f'{inner}</table>')

# ---------------------------------------------------------------- estilos
class Estilo:
    """Estilo A · Sobrio. Los demás estilos lo heredan y cambian lo que les toca."""
    clave, nombre = "A", "Sobrio"
    descripcion = "Encabezado blanco con el logo y una línea turquesa. Lo más cercano a lo que ya se manda."
    se_siente = "Ordenado y formal."
    costo = "El más fácil de mantener y el que mejor aguanta Outlook y el modo oscuro."
    titulo_px = 21

    def __init__(self):
        self.n_sec = 0
        self.modulo = None

    # --- armado del documento
    def documento(self, ir):
        bloques = list(ir["bloques"])
        self.modulo = next((b.get("modulo") for b in bloques if b["t"] == "title"), None)
        hero, bloques = self.hero(bloques, ir)
        cuerpo = "".join(self.bloque(b) for b in bloques)
        return ('<div style="padding:16px 8px;margin:0">'
                f'<table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" border="0" '
                f'bgcolor="#ffffff" style="width:100%;max-width:{ANCHO}px;background-color:#ffffff;'
                f'border:1px solid {LINEA};border-collapse:collapse;{FONT_B};color:{NAVY};font-size:14px;line-height:1.5">'
                f'{self.header(ir["ctx"])}{hero}'
                f'<tr><td style="padding:{self.pad_cuerpo()}">{cuerpo}</td></tr>'
                f'{self.footer(ir["firma"])}</table></div>')

    def pad_cuerpo(self): return "20px 22px"
    def hero(self, bloques, ir): return "", bloques

    def logo_header(self):
        if MARCA_UNICA and self.modulo:
            return marca_img(self.modulo)
        if NOMBRE_TEXTO: return marca_texto()
        return IMG("polydata", 112, 25, "polydata", "display:block;border:0")

    def header(self, ctx):
        return (f'<tr><td style="padding:14px 22px;border-bottom:3px solid {TURQ}">'
                + tabla_pres(f'<tr><td align="left">{self.logo_header()}</td>'
                             f'<td align="right" style="font-size:12px;color:{GRIS}">{esc(ctx)}</td></tr>',
                             "width:100%") + '</td></tr>')

    def footer(self, lineas):
        txt = "<br>".join(rich(l) for l in lineas)
        return (f'<tr><td bgcolor="{SUP}" style="background-color:{SUP};padding:12px 22px;border-top:1px solid {LINEA2};'
                f'font-size:12px;color:{GRIS}">'
                + tabla_pres(f'<tr>{marca_pie()}'
                             f'<td style="font-size:12px;color:{GRIS}">{txt}</td></tr>') + '</td></tr>')

    # --- bloques
    def bloque(self, b):
        return getattr(self, "b_" + b["t"])(b)

    def b_title(self, b):
        extra = ""
        if b.get("modulo") and not MARCA_UNICA:
            extra = " " + mod_img(b["modulo"], 22)
        return (f'<div style="font-size:{self.titulo_px}px;line-height:1.25;font-weight:bold;color:{NAVY};{FONT_H}">'
                f'{rich(b["text"])}{extra}</div>')

    def b_meta(self, b):
        return f'<div style="font-size:12.5px;color:{GRIS};margin:4px 0 14px">{rich(b["text"])}</div>'

    def b_badge(self, b):
        bg, fg = col(b["color"]), b.get("fg", "#ffffff")
        return tabla_pres(f'<tr><td bgcolor="{bg}" style="background-color:{bg};color:{fg};font-size:12px;'
                          f'font-weight:bold;padding:2px 11px;border-radius:999px"><font color="{fg}">{esc(b["text"])}</font></td></tr>',
                          "margin-bottom:8px")

    def b_greeting(self, b):
        return f'<div style="font-size:14px;margin:0 0 14px">{"<br>".join(rich(l) for l in b["lines"])}</div>'

    def b_para(self, b):
        return f'<div style="font-size:13.5px;margin:0 0 12px">{rich(b["text"])}</div>'

    def b_lead(self, b):
        c = col(b.get("color"))
        return tabla_pres(f'<tr><td bgcolor="{c}" width="4" style="background-color:{c};width:4px;font-size:0;line-height:0">&nbsp;</td>'
                          f'<td bgcolor="{SUP}" style="background-color:{SUP};padding:10px 14px;font-size:14px;color:{NAVY}">{rich(b["text"])}</td></tr>',
                          "width:100%;") + sp(20)

    def b_section(self, b):
        self.n_sec += 1
        c = col(b.get("color"))
        head = tabla_pres(f'<tr><td bgcolor="{c}" width="10" height="10" style="background-color:{c};width:10px;height:10px;'
                          f'font-size:0;line-height:0">&nbsp;</td><td style="padding-left:8px;font-size:15px;font-weight:bold;{FONT_H}">'
                          f'{rich(b["title"])}</td></tr>', "")
        return sp(8) + head + sp(8) + "".join(self.bloque(x) for x in b["children"])

    def b_bullets(self, b):
        li = "".join(f'<li style="margin:6px 0">{("<b>" + esc(i["etiqueta"]) + ":</b> ") if i.get("etiqueta") else ""}{rich(i["texto"])}</li>'
                     for i in b["items"])
        return f'<ul style="margin:0;padding-left:20px">{li}</ul>'

    def b_modulos(self, b):
        """Módulos propuestos, como en el menú del PAIS: una fila por módulo con su nombre y descripción
        y la barra del color de su eje. Dónde va el paquete ARM depende de `formato` (ver FORMATOS_MODULOS)."""
        f = b.get("formato", "abajo"); filas = []
        for m in b["items"]:
            c = col(m.get("color")); ct = VERDEAZUL if c == TURQ else c
            nom = f'<div style="font-size:16px;font-weight:bold;color:{ct};{FONT_H}">{esc(m["nombre"])}</div>'
            ds = f'<div style="font-size:13px;color:{GRIS};margin-top:2px">{rich(m["descripcion"])}</div>' if m.get("descripcion") else ""
            pq = m.get("paquete", ""); der = ""; arriba = ""; abajo = ""; paq = ""
            if f == "abajo" and pq:      # nombre, luego el paquete y al final la descripción
                paq = f'<div style="font-size:13px;color:{NAVY};margin-top:3px"><b>{esc(pq)}</b></div>'
            elif f == "etiqueta" and pq:  # «Paquete: ARM Mensual» con línea fina arriba
                abajo = (f'<div style="font-size:13px;color:{NAVY};margin-top:8px;padding-top:6px;border-top:1px solid {LINEA2}">'
                         f'<span style="color:{GRIS}">Paquete</span> &nbsp;<b>{esc(pq.replace("Paquete ", ""))}</b></div>')
            elif f == "derecha" and pq:   # texto a la derecha, sin recuadro
                der = (f'<td align="right" valign="middle" style="padding:8px 14px 8px 6px;font-size:13px;color:{NAVY};white-space:nowrap">'
                       f'<b>{esc(pq)}</b></td>')
            elif f == "sobretitulo" and pq:  # pequeño y en mayúsculas arriba del nombre
                arriba = f'<div style="font-size:11px;letter-spacing:.06em;color:{GRIS};margin-bottom:2px">{esc(pq.upper())}</div>'
            elif f == "bloque" and pq:    # franja de color tenue con el paquete, a todo lo ancho de la fila
                abajo = (f'<div style="margin-top:8px;background-color:{SUP};padding:5px 10px;font-size:13px;color:{NAVY};'
                         f'border-left:3px solid {c}"><b>{esc(pq)}</b></div>')
            cont = f'{arriba}{nom}{paq}{ds}{abajo}'
            fr = b.get("fila", "menu")
            if fr == "franja":   # barra de color a la izquierda, en un recuadro
                fila = (f'<tr><td bgcolor="{c}" width="5" style="background-color:{c};width:5px;font-size:0;line-height:0">&nbsp;</td>'
                        f'<td valign="middle" style="padding:10px 14px">{cont}</td>{der}</tr>')
                filas.append(tabla_pres(fila, f"width:100%;border:1px solid {LINEA2};border-radius:8px;border-collapse:separate;overflow:hidden") + sp(8))
            elif fr == "lista":  # sin recuadro: filas separadas por una línea fina
                fila = f'<tr><td valign="middle" style="padding:10px 2px;border-bottom:1px solid {LINEA2}">{cont}</td>{der}</tr>'
                filas.append(tabla_pres(fila, "width:100%"))
            elif fr == "caja":   # recuadro fino, sin barra
                fila = f'<tr><td valign="middle" style="padding:10px 14px">{cont}</td>{der}</tr>'
                filas.append(tabla_pres(fila, f"width:100%;border:1px solid {LINEA};border-radius:8px;border-collapse:separate") + sp(8))
            elif fr == "fondo":  # fondo gris claro, sin borde ni barra
                fila = f'<tr><td bgcolor="{SUP}" valign="middle" style="background-color:{SUP};padding:10px 14px;border-radius:8px">{cont}</td>{der.replace("padding:8px 14px 8px 6px", "padding:8px 14px 8px 6px;background-color:" + SUP)}</tr>'
                filas.append(tabla_pres(fila, "width:100%;border-collapse:separate") + sp(8))
            elif fr == "menu":     # como el menú del PAIS: fondo tenue del color del eje y nombre en azul marino
                h = c.lstrip("#"); t = SUP if b.get("gris") else "#" + "".join(f"{round(int(h[k:k+2], 16) * 0.13 + 255 * 0.87):02x}" for k in (0, 2, 4))  # gris: mismo fondo que el destacado
                nomn = nom if b.get("gris") else nom.replace(f"color:{ct}", f"color:{NAVY}", 1)  # con fondo gris el nombre lleva el color de su eje
                rad = "12px 0 0 12px" if der else "12px"
                izq = f'<td bgcolor="{t}" valign="middle" style="background-color:{t};padding:14px 18px;border-radius:{rad}">{arriba}{nomn}{paq}{ds}{abajo}</td>'
                dd = der.replace("<td ", f'<td bgcolor="{t}" ', 1).replace("padding:8px 14px 8px 6px", f"padding:8px 18px 8px 6px;background-color:{t};border-radius:0 12px 12px 0") if der else ""
                filas.append(tabla_pres(f"<tr>{izq}{dd}</tr>", "width:100%;border-collapse:separate") + sp(10))
            elif fr == "inicial":  # cuadrito con la inicial en el color del eje, como el ícono del menú del PAIS
                ini = (f'<td width="46" valign="top" style="width:46px;padding:10px 0 10px 2px"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate">'
                       f'<tr><td width="34" height="34" align="center" valign="middle" bgcolor="{c}" style="width:34px;height:34px;background-color:{c};border-radius:8px;'
                       f'color:#ffffff;font-size:17px;font-weight:bold;{FONT_H}"><font color="#ffffff">{esc(m["nombre"][:1].upper())}</font></td></tr></table></td>')
                fila = f'<tr>{ini}<td valign="middle" style="padding:10px 6px 10px 6px;border-bottom:1px solid {LINEA2}">{cont}</td>{der}</tr>'
                filas.append(tabla_pres(fila, "width:100%"))
            elif fr == "numero":   # 01, 02… grande en el color del eje
                num = (f'<td width="46" valign="top" style="width:46px;padding:9px 0 10px 2px;font-size:22px;font-weight:bold;color:{ct};{FONT_H}">{len(filas) + 1:02d}</td>')
                fila = f'<tr>{num}<td valign="top" style="padding:10px 6px 10px 6px;border-bottom:1px solid {LINEA2}">{cont}</td>{der}</tr>'
                filas.append(tabla_pres(fila, "width:100%"))
            elif fr == "tarjeta":  # fondo gris claro con línea de color arriba, como las cifras del estilo D
                fila = (f'<tr><td bgcolor="{SUP}" valign="top" style="background-color:{SUP};border-top:4px solid {c};padding:10px 14px">{cont}</td>{der}</tr>')
                filas.append(tabla_pres(fila, "width:100%;border-collapse:separate") + sp(8))
            elif fr == "subrayado":  # línea corta de color bajo el nombre
                raya = f'<div style="width:34px;height:3px;line-height:3px;font-size:0;background-color:{c};margin:5px 0 4px">&nbsp;</div>'
                cont2 = f'{arriba}{nom}{raya}{paq}{ds}{abajo}'
                fila = f'<tr><td valign="middle" style="padding:10px 2px;border-bottom:1px solid {LINEA2}">{cont2}</td>{der}</tr>'
                filas.append(tabla_pres(fila, "width:100%"))
            elif fr == "punto":  # solo un punto de color antes del nombre
                nom2 = nom.replace('<div style="', f'<div style="', 1).replace(">" + esc(m["nombre"]) + "<", f'><span style="color:{c}">&#9679;</span>&nbsp;{esc(m["nombre"])}<')
                fila = f'<tr><td valign="middle" style="padding:10px 2px;border-bottom:1px solid {LINEA2}">{arriba}{nom2}{paq}{ds}{abajo}</td>{der}</tr>'
                filas.append(tabla_pres(fila, "width:100%"))
        return "".join(filas)

    def th(self, txt, der):
        a = ' align="right"' if der else ""
        return (f'<td{a} bgcolor="{NAVY}" style="background-color:{NAVY};color:#ffffff;padding:7px 10px;font-weight:bold">'
                f'<font color="#ffffff">{esc(txt) or "&nbsp;"}</font></td>')

    def td(self, txt, der, negrita, primera):
        a = ' align="right"' if der else ""
        borde = "" if primera else f"border-top:1px solid {LINEA2};"
        w = "font-weight:bold;" if negrita else ""
        return f'<td{a} style="padding:7px 10px;{borde}{w}">{rich(txt) or "&nbsp;"}</td>'

    def tabla_borde(self): return f"border:1px solid {LINEA};"

    def b_table(self, b):
        der = set(b.get("right", []))
        filas = ""
        if b.get("head"):
            filas += "<tr>" + "".join(self.th(h, i in der) for i, h in enumerate(b["head"])) + "</tr>"
        for r, fila in enumerate(b["rows"]):
            primera = r == 0 and not b.get("head")
            filas += "<tr>" + "".join(self.td(c, i in der, b.get("bold_first") and i == 0, primera)
                                      for i, c in enumerate(fila)) + "</tr>"
        return tabla_pres(filas, f"width:100%;border-collapse:collapse;{self.tabla_borde()}font-size:13.5px;") + sp(12)

    def b_cards(self, b):
        n = len(b["items"]); w = 100 // n
        tds = "".join(f'<td width="{w}%" style="border:1px solid {LINEA};padding:8px 10px">'
                      f'<div style="font-size:11.5px;color:{GRIS}">{esc(i["etiqueta"])}</div>'
                      f'<div style="font-size:14px;font-weight:bold">{rich(i["valor"])}</div></td>' for i in b["items"])
        return tabla_pres(f"<tr>{tds}</tr>", "width:100%;border-collapse:separate;border-spacing:6px 0;margin:0 -6px") + sp(20)

    def b_kpis(self, b):
        return self.b_cards({"items": [{"etiqueta": i["etiqueta"], "valor": i["valor"]} for i in b["items"]]})

    def b_chips(self, b):
        out = ""
        for i in b["items"]:
            out += sp(10) + tabla_pres(f'<tr><td bgcolor="{NAVY}" style="background-color:{NAVY};color:#ffffff;font-size:10.5px;font-weight:bold;'
                              f'padding:1px 6px"><font color="#ffffff">{esc(i["tag"])}</font></td>'
                              f'<td style="padding-left:8px;font-size:13px">{rich(i["texto"])}</td></tr>', "")
        return out

    def b_button(self, b):
        txt = esc(b["text"])
        if b.get("url"):   # botón de verdad: abre la liga (Drive, OneDrive…)
            txt = (f'<a href="{html.escape(b["url"], quote=True)}" style="color:#ffffff;text-decoration:none;display:inline-block">'
                   f'<font color="#ffffff">{txt}</font></a>')
        else:
            txt = f'<font color="#ffffff">{txt}</font>'
        return tabla_pres(f'<tr><td bgcolor="{NAVY}" style="background-color:{NAVY};color:#ffffff;font-size:13px;font-weight:bold;'
                          f'padding:9px 18px;border-radius:8px">{txt}</td></tr>', "margin-top:14px")

    def b_note(self, b):
        return f'<div style="font-size:12px;color:{GRIS};font-style:italic;margin-top:10px">{rich(b["text"])}</div>'


class EstiloB(Estilo):
    clave, nombre = "B", "Banda azul marino"
    descripcion = "Encabezado y pie azul marino con el monograma \"pd\" a color."
    se_siente = "Más marca, más corporativo."
    costo = "El fondo oscuro es lo que más se altera en el modo oscuro de Gmail; por probar."

    def header(self, ctx):
        izq = '<td align="left">' + (marca_img(self.modulo, True) if MARCA_UNICA and self.modulo else marca_texto(True, True) if NOMBRE_TEXTO else IMG("monograma", 38, 38, "pd")) + "</td>"
        return (f'<tr><td bgcolor="{NAVY}" style="background-color:{NAVY};padding:14px 22px;border-bottom:4px solid {TURQ}">'
                + tabla_pres(f'<tr>{izq}<td align="right" style="font-size:12px;color:#cfd7ea">{esc(ctx)}</td></tr>', "width:100%") + '</td></tr>')

    def footer(self, lineas):
        txt = "<br>".join(rich(l).replace("<b>", '<b style="color:#ffffff">') for l in lineas)
        return (f'<tr><td bgcolor="{NAVY}" style="background-color:{NAVY};padding:12px 22px;font-size:12px;color:#b9c3d9">'
                + tabla_pres(f'<tr>{marca_pie()}'
                             f'<td style="font-size:12px;color:#b9c3d9">{txt}</td></tr>') + '</td></tr>')


class EstiloC(Estilo):
    clave, nombre = "C", "Portada de módulo"
    descripcion = "Bloque grande arriba con el nombre del módulo (imagen turquesa) y el título; luego el detalle."
    se_siente = "Como la portada de una presentación."
    costo = "Solo luce cuando el correo es de un módulo; sin módulo queda un bloque con el título."
    titulo_px = 28

    def header(self, ctx):
        if MARCA_UNICA and self.modulo:  # la marca va en la portada
            return (f'<tr><td style="padding:12px 22px;border-bottom:1px solid {LINEA2};font-size:12px;color:{GRIS}">{esc(ctx)}</td></tr>')
        return super().header(ctx).replace(f"border-bottom:3px solid {TURQ}", f"border-bottom:1px solid {LINEA2}")

    def hero(self, bloques, ir):
        t = next((b for b in bloques if b["t"] == "title"), None)
        if not t:
            return "", bloques
        resto = [b for b in bloques if b is not t]
        m = next((b for b in resto if b["t"] == "meta"), None)
        if m:
            resto.remove(m)
        modulo = t.get("modulo")
        c = COLORES[EJE.get(modulo, "turquesa")] if modulo else TURQ
        if not modulo: marca = ""
        elif MARCA_UNICA: marca = marca_img(modulo, escala=1.25) + '<div style="height:12px;line-height:12px;font-size:0">&nbsp;</div>'
        else: marca = mod_img(modulo, 24, "display:block;border:0") + '<div style="height:10px;line-height:10px;font-size:0">&nbsp;</div>'
        meta = f'<div style="font-size:13px;color:{GRIS};margin-top:8px">{rich(m["text"])}</div>' if m else ""
        titulo = (f'<div style="font-size:28px;line-height:1.1;font-weight:bold;color:{NAVY};{FONT_H}">{rich(t["text"])}</div>')
        fila = (f'<tr><td style="padding:0">' + tabla_pres(
            f'<tr><td bgcolor="{c}" width="6" style="background-color:{c};width:6px;font-size:0;line-height:0">&nbsp;</td>'
            f'<td bgcolor="{SUP}" style="background-color:{SUP};padding:22px">{marca}{titulo}{meta}</td></tr>', "width:100%") + '</td></tr>')
        return fila, resto

    def pad_cuerpo(self): return "16px 22px 20px"


class EstiloD(Estilo):
    clave, nombre = "D", "Cifras primero"
    descripcion = "Hasta tres números grandes arriba, cada uno con su color de acento."
    se_siente = "Tablero: los resultados de un vistazo."
    costo = "Solo funciona cuando hay cifras que destacar (WAPE, venta negada, ahorro); sin cifras se ve como el A."

    def header(self, ctx):
        return (f'<tr><td style="padding:10px 22px;border-bottom:1px solid {LINEA2}">'
                + tabla_pres(f'<tr><td align="left">{self.logo_header()}</td>'
                             f'<td align="right" style="font-size:12px;color:{GRIS}">{esc(ctx)}</td></tr>', "width:100%") + '</td></tr>')

    def b_kpis(self, b):
        n = len(b["items"]); w = 100 // n; colores = [CIELO, TURQ, MAG]
        tds = "".join(f'<td width="{w}%" bgcolor="{SUP}" valign="top" style="background-color:{SUP};border-top:4px solid {colores[k % 3]};padding:10px 12px">'
                      f'<div style="font-size:26px;line-height:1.1;font-weight:bold;color:{NAVY};{FONT_H}">{rich(i["valor"])}</div>'
                      f'<div style="font-size:12px;color:{GRIS}">{esc(i["etiqueta"])}</div></td>' for k, i in enumerate(b["items"]))
        return tabla_pres(f"<tr>{tds}</tr>", "width:100%;border-collapse:separate;border-spacing:6px 0;margin:0 -6px") + sp(20)


class EstiloE(Estilo):
    clave, nombre = "E", "Editorial"
    descripcion = "Casi sin cajas: título grande, secciones numeradas en los colores de acento y líneas finas."
    se_siente = "Limpio y moderno, más cercano a un documento."
    costo = "Menos ayuda visual; el correo se apoya en el texto y en la numeración."
    titulo_px = 27

    def header(self, ctx):
        return super().header(ctx).replace(f"border-bottom:3px solid {TURQ}", f"border-bottom:1px solid {LINEA}")

    def pad_cuerpo(self): return "26px 26px 20px"

    def b_section(self, b):
        self.n_sec += 1
        c = col(b.get("color"))
        hijos = "".join(self.bloque(x) for x in b["children"])
        return sp(10) + tabla_pres(f'<tr><td valign="top" width="40" style="width:40px;padding-top:2px;font-size:18px;font-weight:bold;color:{c};{FONT_H}">{self.n_sec:02d}</td>'
                          f'<td valign="top"><div style="font-size:15px;font-weight:bold;color:{NAVY};{FONT_H};margin-bottom:4px">{rich(b["title"])}</div>{hijos}</td></tr>',
                          "width:100%;") + sp(8)

    def th(self, txt, der):
        a = ' align="right"' if der else ""
        return (f'<td{a} style="color:{NAVY};padding:7px 10px 7px 0;font-weight:bold;border-bottom:2px solid {NAVY}">{esc(txt) or "&nbsp;"}</td>')

    def td(self, txt, der, negrita, primera):
        a = ' align="right"' if der else ""
        w = "font-weight:bold;" if negrita else ""
        return f'<td{a} style="padding:7px 10px 7px 0;border-bottom:1px solid {LINEA2};{w}">{rich(txt) or "&nbsp;"}</td>'

    def tabla_borde(self): return ""

    def footer(self, lineas):
        return super().footer(lineas).replace(f'bgcolor="{SUP}" style="background-color:{SUP};', 'bgcolor="#ffffff" style="background-color:#ffffff;').replace(f"border-top:1px solid {LINEA2}", f"border-top:1px solid {LINEA}")


class EstiloF(EstiloB):
    clave, nombre = "F", "Banda con cifras"
    descripcion = "Híbrido de B y D: encabezado y pie azul marino con el monograma, y las cifras grandes arriba con su color de acento."
    se_siente = "Corporativo y a la vez de tablero: la marca arriba y los resultados de un vistazo."
    costo = "Igual que D, solo luce cuando hay cifras que destacar; sin cifras se ve como el B. Hereda el fondo oscuro de B, que es lo que más cambia en el modo oscuro de Gmail."
    b_kpis = EstiloD.b_kpis


for _c in (Estilo, EstiloB, EstiloC, EstiloD, EstiloE, EstiloF):
    ESTILOS[_c.clave] = _c

# ---------------------------------------------------------------- categorías -> IR
def _seg(seq, i): return seq[i % len(seq)]

def _eje_color(modulo, defecto="turquesa"):
    return EJE.get(modulo, defecto)

def firma_de(d, defecto=None):
    """Líneas del pie. Por defecto el nombre y la firma NO van en el HTML: los pone la firma de Gmail de cada persona
    (includeSignature). Del pie solo se conserva la frase de cierre. Con "firma_gmail": false se deja el pie como venga."""
    lineas = list(d.get("firma", defecto or []))
    if not d.get("firma_gmail", True):
        return lineas
    limpias = []
    for l in lineas:
        if "[Nombre]" in l: continue
        m = re.match(r"^\*\*[^*]+\*\* · (.+)$", l)   # "**Polydata** · Saludos cordiales." -> "Saludos cordiales."
        limpias.append(m.group(1) if m else l)
    return limpias or ["Quedamos atentos a dudas o comentarios."]

def ir_alcance(d):
    modulo = d.get("modulo"); b = []
    b.append({"t": "title", "text": d["titulo"], "modulo": modulo})
    if d.get("meta"): b.append({"t": "meta", "text": d["meta"]})
    if d.get("saludo"): b.append({"t": "greeting", "lines": d["saludo"]})
    if d.get("cifras"): b.append({"t": "kpis", "items": d["cifras"]})
    if d.get("en_breve"): b.append({"t": "lead", "text": "**En breve:** " + d["en_breve"], "color": "cielo"})
    for i, s in enumerate(d.get("secciones", [])):
        b.append({"t": "section", "title": s["titulo"], "color": s.get("color") or _seg(["cielo", "turquesa", "magenta"], i),
                  "children": [{"t": "bullets", "items": [x if isinstance(x, dict) else {"texto": x} for x in s["items"]]}]})
    if d.get("siguientes"):
        cols = [("que", "Tarea"), ("quien", "Responsable"), ("cuando", "Fecha")]
        cols = [(k, n) for k, n in cols if any(k in r for r in d["siguientes"])]
        b.append({"t": "section", "title": d.get("titulo_siguientes", "Lo que sigue"), "color": "magenta", "children": [
            {"t": "table", "head": [n for _, n in cols], "rows": [[(r.get(k) or ("[fecha]" if k == "cuando" else "")) for k, _ in cols] for r in d["siguientes"]]}]})
    if d.get("adjuntos"): b.append({"t": "chips", "items": d["adjuntos"]})
    return {"ctx": d.get("ctx") or f"Alcance · {d['cliente']}", "bloques": b, "firma": firma_de(d)}

def ir_reentrenamiento(d):
    modulo = d.get("modulo"); b = []
    b.append({"t": "badge", "text": d.get("estado", "Completado"), "color": "verdeazul"})
    # con una sola imagen el logo del módulo va arriba, no al final del título: sin "·" suelto
    texto = d.get("modulo_texto", "")
    sep = "" if (modulo and MARCA_UNICA) or (not modulo and not texto) else " ·"
    b.append({"t": "title", "text": "Reentrenamiento y monitoreo" + sep + ("" if modulo or not texto else " " + texto), "modulo": modulo})
    b.append({"t": "meta", "text": "Servicio de Actualización, Reentrenamiento y Monitoreo (ARM)"})
    b.append({"t": "cards", "items": [{"etiqueta": "Datos hasta", "valor": d["datos_hasta"]},
                                      {"etiqueta": "Reentrenado el", "valor": d["reentrenado_el"]},
                                      {"etiqueta": "Anterior", "valor": d["anterior"]}]})
    if d.get("cambios"):
        b.append({"t": "section", "title": "Desde el último reentrenamiento", "color": "cielo", "children": [
            {"t": "table", "head": ["Tarea", "Detalle"], "rows": [[c["que"], c["detalle"]] for c in d["cambios"]]}]})
    if d.get("disclaimer"): b.append({"t": "note", "text": d["disclaimer"]})
    return {"ctx": f"ARM · {d['cliente']}", "bloques": b,
            "firma": firma_de(d, ["**Equipo Polydata ARM** · Quedamos atentos a cualquier duda o comentario."])}

def ir_propuesta(d):
    modulo = d.get("modulo"); eje = "aqua"; b = []  # barras y cuadritos siempre en turquesa fuerte (pedido del equipo, 2026-12-22)
    b.append({"t": "title", "text": d.get("titulo", "Propuesta Polydata AI System"), "modulo": modulo})
    if d.get("saludo"): b.append({"t": "greeting", "lines": d["saludo"] if isinstance(d["saludo"], list) else [d["saludo"]]})
    b.append({"t": "meta", "text": d.get("meta", "Gracias por su tiempo en la reunión de hoy.")})
    if d.get("destacado"): b.append({"t": "lead", "text": d["destacado"], "color": eje})
    if d.get("modulos_propuestos"):
        items = []
        for m in d["modulos_propuestos"]:
            clave = str(m.get("modulo", "")).lower()
            items.append({"nombre": m.get("nombre") or clave.capitalize(), "color": _eje_color(clave, "turquesa"),
                          "paquete": m.get("paquete", ""), "descripcion": m.get("descripcion") or MOD_DESC.get(clave, "")})
        b.append({"t": "section", "title": "Módulos propuestos", "color": eje, "children": [{"t": "modulos", "items": items, "formato": d.get("modulos_formato", "etiqueta"), "fila": d.get("modulos_fila", "menu"), "gris": d.get("modulos_gris", False)}]})
    if d.get("modulos_incluidos"):
        b.append({"t": "section", "title": "Módulos incluidos", "color": eje, "children": [
            {"t": "bullets", "items": [x if isinstance(x, dict) else {"texto": x} for x in d["modulos_incluidos"]]}]})
    if d.get("opciones"):
        b.append({"t": "section", "title": "Opciones de paquete ARM", "color": eje, "children": [
            {"t": "table", "head": ["Paquete", "Actualización", "Reentrenamiento y monitoreo", "Inversión mensual"],
             "right": [3], "rows": [[o["paquete"], o["actualizacion"], o["reentrenamiento_monitoreo"], o["inversion"]] for o in d["opciones"]]}]})
    if d.get("liga"):   # la propuesta está en una liga (Drive, OneDrive…): botón que la abre
        b.append({"t": "button", "text": d.get("boton", "Ver la propuesta"), "url": d["liga"]})
    else:               # la propuesta va adjunta: etiqueta de adjunto (no parece botón)
        b.append({"t": "chips", "items": d.get("adjuntos") or [{"tag": "PDF", "texto": "Se adjunta la propuesta de Polydata AI System"}]})
    if d.get("nota"): b.append({"t": "note", "text": d["nota"]})
    return {"ctx": f"Propuesta · {d['cliente']}", "bloques": b, "firma": firma_de(d)}

def ir_cobranza(d):
    b = []; tipo = d.get("tipo", "facturas_arm")
    if tipo == "facturas_arm":
        b.append({"t": "badge", "text": "Facturas del mes", "color": "turquesa", "fg": NAVY})
        b.append({"t": "title", "text": f"Facturas ARM · {d['mes']}"})
        b.append({"t": "meta", "text": f"Servicio de Actualización, Reentrenamiento y Monitoreo (ARM) prestado durante el mes de {d['mes']}"})
        b.append({"t": "section", "title": "Módulos facturados", "color": "turquesa", "children": [
            {"t": "table", "head": ["Módulo", "Periodo"], "rows": [[m, d["mes"]] for m in d["modulos"]]}]})
    else:  # factura_desarrollo
        b.append({"t": "badge", "text": "Factura del mes", "color": "turquesa", "fg": NAVY})
        b.append({"t": "title", "text": f"Factura de desarrollo · {d['mes']}"})
        b.append({"t": "meta", "text": f"Desarrollo de {d['proyecto']} para {d['cliente']}"})
        b.append({"t": "para", "text": f"Les compartimos la factura correspondiente al mes de {d['mes']} por el desarrollo de {d['proyecto']}."})
    b.append({"t": "para", "text": d.get("cierre", "Favor de confirmar acuse de recibo, muchas gracias.")})
    return {"ctx": f"Facturación · {d['cliente']}", "bloques": b,
            "firma": firma_de(d, ["**Polydata** · Saludos cordiales."])}

def ir_activacion(d):
    ev = d["evento"]; etiqueta, bg, fg = EVENTOS[ev]; b = []
    b.append({"t": "badge", "text": etiqueta, "color": bg, "fg": fg})
    b.append({"t": "title", "text": d.get("titulo") or {
        "activacion": "Activación del servicio ARM", "ajuste": "Ajuste de facturación ARM",
        "suspension": "Suspensión de servicio ARM", "reactivacion": "Reactivación de servicio ARM",
        "terminacion": "Terminación de servicio ARM"}[ev]})
    b.append({"t": "meta", "text": f"Servicio ARM de {d.get('modulo_texto', '[módulo]')} para {d['cliente']}"})
    if d.get("comparativo"):
        c = d["comparativo"]
        b.append({"t": "table", "head": ["", "Antes", "Ahora"], "bold_first": True,
                  "rows": [[f, c["antes"].get(f, ""), c["ahora"].get(f, "")] for f in c["campos"]]})
    if d.get("detalles"):
        b.append({"t": "table", "bold_first": True, "rows": d["detalles"]})
    for f in d.get("facturas", []):
        hijos = []
        if f.get("tarjetas"): hijos.append({"t": "cards", "items": f["tarjetas"]})
        if f.get("filas"): hijos.append({"t": "table", "bold_first": True, "rows": f["filas"]})
        b.append({"t": "section", "title": f["titulo"], "color": "turquesa", "children": hijos})
    b.append({"t": "note", "text": d.get("cierre", "Quedo atenta a cualquier comentario o duda adicional.")})
    return {"ctx": f"Servicio ARM · {d['cliente']}", "bloques": b,
            "firma": firma_de(d, ["**Polydata** · Saludos cordiales."])}

# Estas categorías salen de la cuenta de ARM, no de la cuenta de quien crea el borrador (el conector no deja elegir el "De:")
CATEGORIAS_ARM = {"reentrenamiento"}  # solo los de reentrenamiento salen de la cuenta de ARM
AVISO_ARM = ("Este correo sale de la cuenta de ARM. El borrador quedó en la cuenta de quien lo creó: "
             "cambia el \"De:\" a la cuenta de ARM antes de enviarlo.")

CATEGORIAS = {"alcance": ir_alcance, "reentrenamiento": ir_reentrenamiento, "propuesta": ir_propuesta,
              "cobranza": ir_cobranza, "activacion": ir_activacion}

# ---------------------------------------------------------------- salidas
def a_texto(ir):
    L = [ir["ctx"], ""]
    def blk(b, nivel=0):
        t = b["t"]
        if t == "title": L.append(plain(b["text"]) + (f" {b['modulo'].capitalize()}" if b.get("modulo") else f" {NOMBRE_TEXTO}" if NOMBRE_TEXTO and NOMBRE_TEXTO.lower() not in b["text"].lower() else ""));
        elif t in ("meta", "para", "note", "lead"): L.append(plain(b["text"]))
        elif t == "badge": L.append(f"[{b['text']}]")
        elif t == "greeting": L.extend(plain(x) for x in b["lines"])
        elif t == "section":
            L.append(""); L.append(plain(b["title"]))
            for x in b["children"]: blk(x)
        elif t == "bullets":
            for i in b["items"]: L.append("- " + (i["etiqueta"] + ": " if i.get("etiqueta") else "") + plain(i["texto"]))
        elif t == "modulos":
            for m in b["items"]:
                L.append(m["nombre"])
                if m.get("paquete"): L.append(m["paquete"])
                if m.get("descripcion"): L.append(plain(m["descripcion"]))
                L.append("")
        elif t == "table":
            if b.get("head"): L.append(" / ".join(x for x in b["head"] if x))
            for r in b["rows"]: L.append(" / ".join(plain(x) for x in r))
        elif t in ("cards", "kpis"):
            L.append(" / ".join(f"{i['etiqueta']}: {plain(i['valor'])}" for i in b["items"]))
        elif t == "chips":
            for i in b["items"]:
                t = plain(i["texto"]); L.append((t if t.lower().startswith("se adjunta") else f"Adjunto: {t}") + f" ({i['tag']})")
        elif t == "button": L.append(b["text"] + (f": {b['url']}" if b.get("url") else ""))
        L.append("")
    for b in ir["bloques"]: blk(b)
    L.extend(plain(x) for x in ir["firma"])
    return re.sub(r"\n{3,}", "\n\n", "\n".join(L)).strip()

def claves_img(htm):
    # Una entrada por cada uso, en el orden en que aparece en el HTML. Si un logo se usa dos veces
    # (p. ej. el monograma en el encabezado y en el pie) va como dos adjuntos distintos: si se
    # comparte uno solo, Gmail lo duplica al enviar y reordena los cid (los logos llegan cambiados).
    return re.findall(r"\{\{img:([^}]+)\}\}", htm)

def nombre_adjunto(i, key):
    return f"{i:02d}-{img_path(key).name}"

def resolver_img(htm, modo, claves, datos_uri=None):
    for i, k in enumerate(claves):
        marca = f'src="{{{{img:{k}}}}}"'
        if modo == "cid": nuevo = f'src="cid:att{i}"'
        elif modo == "data": nuevo = f'src="{datos_uri[k]}"'
        else: nuevo = f'src="" data-img="{k}"'
        htm = htm.replace(marca, nuevo, 1)
    return htm

def uri(key):
    return "data:image/png;base64," + base64.b64encode(img_path(key).read_bytes()).decode()

def _textos(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for k, v in x.items():
            if k not in ("t", "color", "fg", "modulo"):
                yield from _textos(v)
    elif isinstance(x, list):
        for v in x:
            yield from _textos(v)

def huecos(ir):
    """Textos pendientes de llenar: lo que quedó entre corchetes, p. ej. [fecha]."""
    return sorted({h for t in _textos(ir) for h in re.findall(r"\[[^\]\[]{1,60}\]", t)})

def leer_config():
    try:
        return json.loads(CONFIG.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {"estilo_activo": None, "estilo_por_defecto": "A"}

def elegir_estilo(pedido):
    cfg = leer_config(); act = cfg.get("estilo_activo")
    if act:
        if pedido and pedido.upper() != act:
            sys.exit(f"Este plugin está limitado al estilo {act} ({ESTILOS[act].nombre}). No se pueden generar otros estilos.")
        return act
    return (pedido or cfg.get("estilo_por_defecto", "A")).upper()

def construir(categoria, estilo, datos):
    ir = CATEGORIAS[categoria](datos)
    est = ESTILOS[estilo]()
    return ir, est.documento(ir)

def sha(path): return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def buscar_contactos(ruta=None):
    """Archivo de contactos de quien usa el plugin (correos_contactos.json). No viaja con el plugin."""
    candidatos = [ruta, os.environ.get("POLYDATA_CONTACTOS"), "correos_contactos.json"]
    for c in candidatos:
        if c and Path(c).expanduser().exists():
            return Path(c).expanduser().resolve()
    return None

def buscar_modulos(ruta=None):
    """Archivo de siglas de quien usa el plugin (correos_modulos.json): sigla del cliente -> módulo. No viaja con el plugin."""
    for c in [ruta, os.environ.get("POLYDATA_MODULOS"), "correos_modulos.json"]:
        if c and Path(c).expanduser().exists():
            return Path(c).expanduser().resolve()
    return None

def resolver_modulo(datos, ruta=None):
    """'modulo' puede ser un módulo (replenisher...) o una sigla del cliente (por ejemplo, ABC). Nunca se adivina:
    si no se reconoce, se quita el logo y se devuelve un aviso. Devuelve (modulo o None, aviso o None)."""
    m = datos.get("modulo")
    if not m: return None, None
    clave = str(m).strip().lower()
    if clave in MOD_INFO: return clave, None
    f = buscar_modulos(ruta)
    if f:
        reg = {k.lower(): v for k, v in json.loads(f.read_text(encoding="utf-8")).items() if not k.startswith("_")}
        v = str(reg.get(clave, "")).lower()
        if v in MOD_INFO: return v, None
    donde = "no está en tu correos_modulos.json" if f else "no hay archivo correos_modulos.json"
    return None, ("«%s» no es un módulo de Polydata y %s; el correo sale sin logo de módulo. "
                  "Dime a qué módulo corresponde (%s) y lo agrego." % (m, donde, ", ".join(sorted(MOD_INFO))))

def personalizado_de(datos, ruta=None):
    """Nombre de un módulo PROPIO (no es uno de los 9 del PAIS; sale como texto junto al logo de Polydata), si lo hay: viene en 'modulo_personalizado' o la
    sigla de 'modulo' está en correos_modulos.json como "personalizado:nombre". Si es uno de los 9, no es personalizado."""
    p = datos.get("modulo_personalizado")
    if not p:
        f = buscar_modulos(ruta); clave = str(datos.get("modulo", "")).strip().lower()
        if f and clave:
            reg = {k.lower(): v for k, v in json.loads(f.read_text(encoding="utf-8")).items() if not k.startswith("_")}
            v = str(reg.get(clave, ""))
            if v.lower().startswith("personalizado:"): p = v.split(":", 1)[1]
    if not p: return None
    return None if str(p).strip().lower() in MOD_INFO else str(p).strip()

def destinatarios(datos, ruta_contactos=None):
    """Devuelve (para, cc, aviso). Lo que la persona puso en 'para'/'cc' manda; 'contacto' completa lo que falte."""
    para, cc, aviso = list(datos.get("para", [])), list(datos.get("cc", [])), None
    nombre = datos.get("contacto")
    if not nombre or para:
        return para, cc, aviso
    f = buscar_contactos(ruta_contactos)
    if not f:
        return para, cc, "Se pidió el contacto «%s» pero no hay archivo correos_contactos.json; el borrador queda sin destinatarios." % nombre
    reg = json.loads(f.read_text(encoding="utf-8"))
    clave = next((k for k, v in reg.items() if not k.startswith("_") and (k.lower() == nombre.lower()
                  or nombre.lower() in [a.lower() for a in v.get("alias", [])])), None)
    if not clave:
        return para, cc, "No encontré «%s» en %s." % (nombre, f.name)
    para = list(reg[clave].get("para", []))
    cc = sorted(set(cc) | set(reg[clave].get("cc", [])) | set(reg.get("_siempre_cc", [])))
    return para, cc, None


def cmd_render(a):
    datos = json.loads(Path(a.datos).read_text(encoding="utf-8"))
    cat = a.categoria or datos.get("categoria")
    if cat not in CATEGORIAS: sys.exit(f"Categoría desconocida: {cat}. Opciones: {', '.join(CATEGORIAS)}")
    est = elegir_estilo(a.estilo)
    salida = Path(a.salida or f"correos_salida/{cat}-{datetime.now():%Y%m%d-%H%M%S}").resolve()
    pers = personalizado_de(datos, a.modulos)
    global NOMBRE_TEXTO
    NOMBRE_TEXTO = pers
    if pers:  # módulo propio (no es uno de los 9 del PAIS): sin logo de módulo, su nombre sale como texto
        modulo, aviso_modulo = None, None
    else:
        modulo, aviso_modulo = resolver_modulo(datos, a.modulos)
    if "modulo" in datos:
        datos["modulo"] = modulo
        if modulo is None: datos.pop("modulo")
    firma_gmail = bool(datos.get("firma_gmail", True))  # por defecto firma la cuenta de Gmail de cada quien
    ir, htm = construir(cat, est, datos)
    claves = claves_img(htm)
    adj_dir = salida / "adjuntos"; adj_dir.mkdir(parents=True, exist_ok=True)
    adj = []
    for i, k in enumerate(claves):
        nombre = nombre_adjunto(i, k); destino = adj_dir / nombre
        shutil.copyfile(img_path(k), destino)
        adj.append({"content": f"sha256:{sha(destino)}:{destino.as_posix()}", "filename": nombre,
                    "mimeType": "image/png", "inline": True})
    # copia con los logos en base64 (versión chica) por si el cliente no deja pasar la referencia sha256
    chicas = [img_chica(k) for k in claves]
    adj_b64 = None
    if claves and all(chicas):
        adj_b64 = [{**x, "content": base64.b64encode(c.read_bytes()).decode("ascii")} for x, c in zip(adj, chicas)]
    for f in datos.get("archivos", []):  # archivos reales (PDF, Excel...) van después de los logos
        p = Path(f).expanduser().resolve()
        if not p.exists(): sys.exit(f"No existe el archivo a adjuntar: {p}")
        mime = {".pdf": "application/pdf", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                ".csv": "text/csv"}.get(p.suffix.lower(), "application/octet-stream")
        adj.append({"content": f"sha256:{sha(p)}:{p.as_posix()}", "filename": p.name, "mimeType": mime, "inline": False})
    para, cc, aviso_dest = destinatarios(datos, a.contactos)
    borrador = {"to": para, "cc": cc, "subject": datos["asunto"],
                "body": a_texto(ir), "htmlBody": resolver_img(htm, "cid", claves), "attachments": adj}
    if firma_gmail: borrador["includeSignature"] = True
    if adj_b64:
        # los archivos reales (PDF, Excel) no caben en base64 dentro de la llamada: siguen por referencia
        extra = adj[len(adj_b64):]
        (salida / "borrador-base64.json").write_text(json.dumps({**borrador, "attachments": adj_b64 + extra},
                                                                 ensure_ascii=False, indent=1), encoding="utf-8")
    (salida / "borrador.json").write_text(json.dumps(borrador, ensure_ascii=False, indent=1), encoding="utf-8")
    vista = resolver_img(htm, "data", claves, {k: uri(k) for k in claves})
    (salida / "vista.html").write_text(
        f'<!doctype html><html lang="es"><meta charset="utf-8"><title>{esc(datos["asunto"])}</title>'
        f'<body style="margin:0;background:#e9edf4">{vista}</body></html>', encoding="utf-8")
    print(json.dumps({"estilo": est, "categoria": cat, "borrador": str(salida / "borrador.json"),
                      "vista": str(salida / "vista.html"), "borrador_base64": str(salida / "borrador-base64.json") if adj_b64 else None, "adjuntos": [x["filename"] for x in adj],
                      "huecos_sin_llenar": huecos(ir), "destinatarios": {"para": len(para), "cc": len(cc)},
                      "aviso": aviso_dest, "aviso_modulo": aviso_modulo,
                      "aviso_remitente": AVISO_ARM if cat in CATEGORIAS_ARM else None}, ensure_ascii=False, indent=1))

def cmd_ejemplo(a):
    p = EJEMPLOS / f"{a.categoria}{'-' + a.evento if a.evento else ''}.json"
    print(p.read_text(encoding="utf-8"))

def cmd_estilos(a):
    act = leer_config().get("estilo_activo")
    print("Estilo bloqueado:", act or "ninguno (todos disponibles)")
    for k, c in ESTILOS.items():
        print(f"  {k} · {c.nombre}: {c.descripcion}")

def cmd_bloquear(a):
    est = None if a.estilo.lower() in ("ninguno", "none", "-") else a.estilo.upper()
    if est and est not in ESTILOS: sys.exit(f"Estilo desconocido: {est}")
    cfg = leer_config(); cfg["estilo_activo"] = est
    CONFIG.parent.mkdir(exist_ok=True)
    CONFIG.write_text(json.dumps(cfg, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Estilo bloqueado:", est or "ninguno")

def cmd_evaluacion(a):
    sys.path.insert(0, str(HERE))
    import evaluacion
    evaluacion.generar(Path(a.salida), artifact=a.artifact)

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="cmd", required=True)
    r = s.add_parser("render"); r.add_argument("datos"); r.add_argument("--categoria"); r.add_argument("--estilo"); r.add_argument("--salida"); r.add_argument("--contactos", help="ruta de correos_contactos.json (por defecto, el de la carpeta de trabajo)"); r.add_argument("--modulos", help="ruta de correos_modulos.json (siglas del cliente -> módulo; por defecto, el de la carpeta de trabajo)"); r.set_defaults(f=cmd_render)
    e = s.add_parser("ejemplo"); e.add_argument("categoria"); e.add_argument("--evento"); e.set_defaults(f=cmd_ejemplo)
    s.add_parser("estilos").set_defaults(f=cmd_estilos)
    b = s.add_parser("bloquear"); b.add_argument("estilo", help="A..F, o 'ninguno' para quitar el bloqueo"); b.set_defaults(f=cmd_bloquear)
    v = s.add_parser("evaluacion"); v.add_argument("--salida", required=True); v.add_argument("--artifact", action="store_true", help="versión lista para publicar como artifact"); v.set_defaults(f=cmd_evaluacion)
    a = p.parse_args(); a.f(a)
