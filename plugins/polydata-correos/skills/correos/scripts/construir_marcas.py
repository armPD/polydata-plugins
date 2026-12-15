"""Arma las marcas de una sola imagen: logo de Polydata (o el monograma) + línea + logo del módulo.

Solo hace falta correrlo si cambian los logos (necesita Pillow: pip install pillow). Los PNG que genera
ya viajan en assets/marcas/, así que quien usa el plugin no necesita Pillow.

Por qué una sola imagen: Gmail reordena los adjuntos al enviar y, con varias imágenes, los logos llegan
cambiados de lugar (ver references/gmail.md).
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parent.parent / "assets"
K = 4  # resolución: 4 px de imagen por cada px que se muestra

def escalar(im, w, h):
    """Redimensiona sin halo (alfa premultiplicado)."""
    return im.convert("RGBa").resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS).convert("RGBA")

def marca(base, base_w, base_h, mod_png, mod_w, mod_h, color_linea, alto_ref=22, hueco=12):
    dw, dh = mod_w * alto_ref / 471, mod_h * alto_ref / 471          # tamaño mostrado del módulo
    alto = max(base_h, dh)
    ancho = base_w + hueco + 1 + hueco + dw
    lienzo = Image.new("RGBA", (round(ancho * K), round(alto * K)), (0, 0, 0, 0))
    lienzo.alpha_composite(escalar(base, base_w * K, base_h * K), (0, round((alto - base_h) / 2 * K)))
    d = ImageDraw.Draw(lienzo)
    x = (base_w + hueco) * K
    lin_h = min(alto, 20) * K
    y0 = round((alto * K - lin_h) / 2)
    d.rectangle([x, y0, x + K - 1, y0 + lin_h], fill=color_linea)
    mod = escalar(mod_png, dw * K, dh * K)
    lienzo.alpha_composite(mod, (round((base_w + hueco + 1 + hueco) * K), round((alto - dh) / 2 * K)))
    return lienzo, round(ancho), round(alto)

def main():
    info = json.loads((ASSETS / "modulos.json").read_text(encoding="utf-8"))
    pd = Image.open(ASSETS / "logos/polydata.png").convert("RGBA")
    mono = Image.open(ASSETS / "logos/monograma-pd.png").convert("RGBA")
    out = ASSETS / "marcas"; out.mkdir(exist_ok=True)
    chicas = ASSETS / "marcas_chicas"; chicas.mkdir(exist_ok=True)
    medidas = {}
    for slug, i in info.items():
        m = Image.open(ASSETS / f"modulos/{slug}.png").convert("RGBA")
        for nombre, base, bw, bh, linea in (("pd", pd, 112, 25, "#d5dbe6"), ("mono", mono, 38, 38, "#4a6090")):
            im, w, h = marca(base, bw, bh, m, i["w"], i["h"], linea)
            im.save(out / f"{nombre}-{slug}.png", optimize=True)
            # versión chica (2 px por px mostrado, 32 colores): pesa 2-3 KB y cabe como base64 dentro de la llamada a
            # create_draft, para los clientes que no dejan pasar la referencia sha256 (ver references/gmail.md)
            ch = im.resize((round(w * 2), round(h * 2)), Image.LANCZOS)
            ch.quantize(colors=32, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(
                chicas / f"{nombre}-{slug}.png", optimize=True)
            medidas[f"{nombre}-{slug}"] = {"w": w, "h": h}
    # logos sueltos (correos sin logo de módulo): también en versión chica para el base64
    for nombre, im, bw, bh in (("polydata", pd, 112, 25), ("monograma", mono, 38, 38)):
        im.resize((bw * 2, bh * 2), Image.LANCZOS).quantize(
            colors=32, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(
            chicas / f"{nombre}.png", optimize=True)
    (ASSETS / "marcas.json").write_text(json.dumps(medidas, indent=1), encoding="utf-8")
    print(len(medidas), "marcas en", out)

if __name__ == "__main__":
    main()
