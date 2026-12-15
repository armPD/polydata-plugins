"""Visor sencillo: el correo a pantalla completa, con botones para cambiar de tipo y de estilo.
Uso:  python correos.py visor --salida visor.html   (o: python visor.py visor.html)
"""
import json
import sys
from pathlib import Path

import evaluacion as ev

PAGINA = """<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Visor de correos Polydata</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
html,body{margin:0;height:100%;font-family:Segoe UI,Arial,sans-serif;background:#e9edf3}
body{display:flex;flex-direction:column}
.barra{background:#0d2350;color:#fff;padding:8px 14px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.grupo{display:flex;gap:6px;align-items:center}
.grupo b{font-size:12px;opacity:.7;margin-right:4px;font-weight:600}
button{border:1px solid #458cff;background:transparent;color:#fff;border-radius:6px;padding:5px 11px;font-size:13px;cursor:pointer}
button[aria-pressed=true]{background:#458cff;font-weight:600}
button:hover{background:#2d4a85}
.info{font-size:12px;opacity:.8;margin-left:auto}
iframe{flex:1;border:0;width:100%;background:#e9edf3}
</style></head><body>
<div class="barra">
  <div class="grupo"><b>Tipo</b><span id="cats"></span></div>
  <div class="grupo"><b>Estilo</b><span id="ests"></span></div>
  <div class="info" id="info"></div>
</div>
<iframe id="v"></iframe>
<script>
const DATA = /*__DATOS__*/null;
let ci = 0, ei = 0;
const $ = id => document.getElementById(id);
function pinta(){
  const c = DATA.categorias[ci], e = c.estilos[ei];
  $('cats').replaceChildren(...DATA.categorias.map((x,i)=>{const b=document.createElement('button');b.textContent=x.nombre;b.setAttribute('aria-pressed',i===ci);b.onclick=()=>{ci=i;pinta()};return b}));
  $('ests').replaceChildren(...c.estilos.map((x,i)=>{const b=document.createElement('button');b.textContent=x.clave+' · '+x.nombre;b.setAttribute('aria-pressed',i===ei);b.onclick=()=>{ei=i;pinta()};return b}));
  $('info').textContent = e.descripcion + '  (flechas: ←→ estilo, ↑↓ tipo)';
  const html = e.html.replace(/<img([^>]*?)src=""([^>]*?)data-img="([^"]+)"/g,(m,a,b,k)=>'<img'+a+b+'src="'+DATA.imgs[k]+'" data-img="'+k+'"');
  $('v').srcdoc = '<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#e9edf3}</style></head><body>'+html+'</body></html>';
}
document.addEventListener('keydown',ev=>{
  const n=DATA.categorias.length, m=DATA.categorias[ci].estilos.length;
  if(ev.key==='ArrowRight')ei=(ei+1)%m; else if(ev.key==='ArrowLeft')ei=(ei+m-1)%m;
  else if(ev.key==='ArrowDown')ci=(ci+1)%n; else if(ev.key==='ArrowUp')ci=(ci+n-1)%n; else return;
  pinta();
});
pinta();
</script></body></html>"""


def generar(salida: Path):
    datos = json.dumps(ev.datos_pagina(), ensure_ascii=False).replace("</", "<\\/")
    salida.write_text(PAGINA.replace("/*__DATOS__*/null", datos), encoding="utf-8")
    print("Visor:", salida.resolve(), f"({salida.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    generar(Path(sys.argv[1] if len(sys.argv) > 1 else "visor.html"))
