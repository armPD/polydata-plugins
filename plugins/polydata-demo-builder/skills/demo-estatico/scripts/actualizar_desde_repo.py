"""Actualiza el plugin con lo último de la Biblioteca Polydata (repo polydata-design-system).

Uso:  python actualizar_desde_repo.py <ruta a polydata-design-system>
Copia polydata.css/js, pantalla.css e imágenes a assets/base, genera las plantillas
(rutas ajustadas a ../_base/), copia los ejemplos de cada componente a references/ejemplos
y regenera references/catalogo.md. Lo corre quien mantiene el plugin, no la unidad comercial.
"""
import json, re, shutil, sys
from pathlib import Path

repo = Path(sys.argv[1]).resolve()
bib = repo / "biblioteca"
skill = Path(__file__).resolve().parent.parent
base = skill / "assets" / "base"
comp = bib / "componentes"

# 1. Base compartida (vendor/ = tipografías, lucide y Chart.js locales para que la demo funcione sin internet;
#    no vienen del repo, se conservan al regenerar)
vendor = skill / "assets" / "_vendor_respaldo"
shutil.rmtree(vendor, ignore_errors=True)
if (base / "vendor").exists():
    shutil.move(str(base / "vendor"), str(vendor))
shutil.rmtree(base, ignore_errors=True)
(base / "img").mkdir(parents=True)
if vendor.exists():
    shutil.move(str(vendor), str(base / "vendor"))
for f in ("polydata.css", "polydata.js"):
    shutil.copy(comp / f, base / f)
shutil.copy(comp / "_pantalla" / "pantalla.css", base / "pantalla.css")
for img in (bib / "img").rglob("*.png"):
    destino = base / "img" / img.relative_to(bib / "img")
    destino.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(img, destino)


def con_giro(nombre, h):
    """Los datos de giro (categorías, regiones, sucursales, CEDIS, nombres) salen de _base/datos/<giro>.js."""
    def cambia(patron, nuevo):
        nonlocal h
        h, n = re.subn(patron, lambda m: nuevo, h, count=1, flags=re.S)
        assert n == 1, nombre + ": no encontré " + patron[:30]
    giro = "farmacia" if nombre == "replenisher" else "abarrotes"
    h = h.replace('<script src="../_base/polydata.js"></script>',
                  '<script src="../_base/polydata.js"></script>\n<script src="../_base/datos/' + giro + '.js"></script>', 1)
    if nombre == "replenisher":
        cambia(r'const CATEGORIAS = \[.*?\];\n\s*const REGIONES = \[.*?\];\n\s*const SUCURSALES = \[.*?\n\s*\];',
               'const CATEGORIAS = window.GIRO.categorias, REGIONES = window.GIRO.regiones, SUCURSALES = window.GIRO.sucursales; // de _base/datos/<giro>.js')
        for a, b in (("cifra: 8, total: 8", "cifra: CATEGORIAS.length, total: CATEGORIAS.length"),
                     ("cifra: 40, total: 40", "cifra: PRODUCTOS.length, total: PRODUCTOS.length"),
                     ("cifra: 6, total: 6", "cifra: REGIONES.length, total: REGIONES.length"),
                     ("cifra: 15, total: 15", "cifra: SUCURSALES.length, total: SUCURSALES.length")):
            assert a in h, a
            h = h.replace(a, b, 1)
    else:
        cambia(r'const CEDIS = \[\[.*?\]\];\n\s*const CATEGORIAS = \[.*?\];\n\s*const NOMBRES = \[.*?\];',
               'const CEDIS = window.GIRO.cedis, CATEGORIAS = window.GIRO.categorias, NOMBRES = window.GIRO.nombres; // de _base/datos/<giro>.js')
        a = "cifra: 6, total: 6"
        assert a in h, a
        h = h.replace(a, "cifra: CATEGORIAS.length, total: CATEGORIAS.length", 1)
    return h


def giro_generico(nombre, h):
    """Pantallas nuevas: el bloque entre /*GIRO-INICIO*/ y /*GIRO-FIN*/ (const CATEGORIAS, REGIONES, SUCURSALES,
    CEDIS, NOMBRES con datos de ejemplo) se cambia por window.GIRO, que viene de _base/datos/<giro>.js."""
    m = re.search(r"[ \t]*/\*GIRO-INICIO\*/.*?/\*GIRO-FIN\*/", h, re.S)
    if m:
        usados = re.findall(r"const (CATEGORIAS|REGIONES|SUCURSALES|CEDIS|NOMBRES)", m.group(0))
        asigna = ", ".join(f"{n} = window.GIRO.{n.lower()}" for n in usados)
        h = h.replace(m.group(0), "    const " + asigna + "; // de _base/datos/<giro>.js", 1)
    h = h.replace('<script src="../_base/polydata.js"></script>',
                  '<script src="../_base/polydata.js"></script>\n<script src="../_base/datos/farmacia.js"></script>', 1)
    return h


def sin_internet(h):
    """Cambia las librerías de CDN por las copias de _base/vendor (la demo se ve sin conexión)."""
    h = re.sub(r'\s*<link rel="preconnect" href="https://fonts.googleapis.com"[^>]*>', "", h)
    h, n1 = re.subn(r'<link href="https://fonts.googleapis.com/css2[^>]*>', '<link rel="stylesheet" href="../_base/vendor/fuentes.css" />', h)
    h, n2 = re.subn(r'https://unpkg.com/lucide@[^"]*', "../_base/vendor/lucide.min.js", h)
    h, n3 = re.subn(r'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/[^"]*', "../_base/vendor/chart.umd.min.js", h)
    assert (n1, n2, n3) == (1, 1, 1), "sin_internet: no encontré fuentes/lucide/Chart.js en la plantilla"
    return h


# 2. Plantillas (pantallas de ejemplo del PAIS)
plantillas = skill / "assets" / "plantillas"
shutil.rmtree(plantillas, ignore_errors=True)
plantillas.mkdir(parents=True)
pantallas = sorted(p.name[len("pantalla-"):] for p in comp.glob("pantalla-*") if (p / "demo.html").exists())
for nombre in pantallas:
    h = (comp / f"pantalla-{nombre}" / "demo.html").read_text(encoding="utf-8")
    h = h.replace("../polydata.css", "../_base/polydata.css")
    h = h.replace("../_pantalla/pantalla.css", "../_base/pantalla.css")
    h = h.replace("../polydata.js", "../_base/polydata.js")
    h = h.replace("../../img/", "../_base/img/")
    h = re.sub(r'\n\s*volver: "[^"]*",', "", h)
    h = re.sub(r'\n\s*<div class="pp-nota">.*?</div>\n', "\n", h, flags=re.S)
    h = h.replace("<title>Polydata", "<title>Demo Polydata", 1)
    h = con_giro(nombre, h) if nombre in ("replenisher", "supplier") else giro_generico(nombre, h)
    h = sin_internet(h)
    # Home: entrar a un módulo abre la demo de ese módulo en la carpeta de demos (../<módulo>/index.html)
    h = h.replace("`../pantalla-${carpeta}/demo.html`", "`../${carpeta}/index.html`")
    (plantillas / f"{nombre}.html").write_text(h, encoding="utf-8")

# 3. Ejemplos por componente (solo para leer a demanda)
ej = skill / "references" / "ejemplos"
shutil.rmtree(ej, ignore_errors=True)
ej.mkdir(parents=True)
for d in sorted(comp.iterdir()):
    if (d / "demo.html").exists() and not d.name.startswith("pantalla-"):
        shutil.copy(d / "demo.html", ej / f"{d.name}.html")

# 3b. Reglas del design system (para consultar a demanda)
shutil.copy(repo / "design-system" / "project" / "README.md", skill / "references" / "reglas-ds.md")

# 4. Catálogo compacto
s = (comp / "lista.js").read_text(encoding="utf-8")
lista = json.loads(s[s.index("["): s.rindex("]") + 1])
def corto(t, n=150):
    t = " ".join(t.split())
    if len(t) <= n: return t
    cut = t[:n]
    p = cut.rfind(". ")
    return cut[: p + 1] if p > 60 else cut.rstrip() + "…"
grupos = {}
for c in lista:
    if c["carpeta"].startswith("pantalla-"): continue
    grupos.setdefault(c["grupo"], []).append(c)
out = ["# Catálogo de componentes (generado; no editar a mano)", "",
       "Cada línea: **Nombre** `carpeta` — cómo se llama — para qué sirve. Para ver opciones exactas:",
       "`grep -n \"PD.nombre\" ../_base/polydata.js` o lee `references/ejemplos/<carpeta>.html`.", ""]
for g, items in grupos.items():
    out.append(f"## {g}")
    for c in sorted(items, key=lambda x: x["orden"]):
        f = ", ".join(x.split("(")[0] for x in c["funciones"]) or "solo HTML/CSS"
        cl = " ".join(c["clases"][:3])
        out.append(f"- **{c['nombre']}** `{c['carpeta']}` — {f}{' · ' + cl if not c['funciones'] and cl else ''} — {corto(c['descripcion'])}")
    out.append("")
(skill / "references" / "catalogo.md").write_text("\n".join(out), encoding="utf-8")
print("Listo:", len(lista), "componentes")
