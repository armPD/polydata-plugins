"""Visor sencillo: el correo a pantalla completa, con botones para cambiar de tipo y de estilo.
Uso:  python correos.py visor --salida visor.html   (o: python visor.py visor.html [votos.json])
"""
import json
import sys
from pathlib import Path

import evaluacion as ev

PAGINA = """<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Visor de correos Polydata</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
html,body{margin:0;font-family:Segoe UI,Arial,sans-serif;background:#e9edf3}
.barra{position:sticky;top:0;z-index:5;background:#0d2350;color:#fff;padding:8px 14px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.grupo{display:flex;gap:6px;align-items:center}
.grupo b{font-size:12px;opacity:.7;margin-right:4px;font-weight:600}
button{border:1px solid #458cff;background:transparent;color:#fff;border-radius:6px;padding:5px 11px;font-size:13px;cursor:pointer}
button[aria-pressed=true]{background:#458cff;font-weight:600}
button:hover{background:#2d4a85}
.info{font-size:12px;opacity:.8;margin-left:auto}
#marco{display:flex;justify-content:center;padding:18px 0 40px;background:#e9edf3}
iframe{border:0;width:100%;height:600px;max-width:var(--ancho,100%);background:#e9edf3;box-shadow:0 0 0 1px #d5dbe6}
.res,#marco{scroll-margin-top:52px}
.res{padding:26px 28px 30px;background:#fff;color:#0d2350}
.res h2{margin:0 0 4px;font-size:22px}.res p.s{margin:0 0 18px;color:#5b6478;font-size:13px}
.res table{border-collapse:collapse;margin:8px 0 22px;font-size:14px}
.res th{background:#0d2350;color:#fff;padding:7px 12px;text-align:center;font-weight:600;font-size:13px}
.res th:first-child,.res td:first-child{text-align:left}
.res td{padding:7px 12px;border-bottom:1px solid #e3e7ef;text-align:center}
.barras{max-width:640px}.fila{display:grid;grid-template-columns:200px 1fr 70px;gap:12px;align-items:center;margin:7px 0}
.fila .pista{background:#eef1f6;border-radius:6px;height:22px;overflow:hidden}.fila .rel{height:100%;background:#a9b1c1;border-radius:6px}
.fila.gana .rel{background:#47ddd2}.fila.gana .et{font-weight:700}.fila .num{font-size:13px;color:#5b6478}
.tarjetas{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-bottom:10px}
.tarjeta{border:1px solid #d5dbe6;border-radius:10px;padding:12px 14px}.tt{font-weight:700;margin-bottom:8px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.chip{background:#eef1f6;border-radius:999px;padding:4px 10px;font-size:13px}
.chip.top{background:#47ddd2;font-weight:700}
.res small{color:#5b6478}.res h3{margin:18px 0 4px;font-size:15px}
</style></head><body>
<div class="barra">
  <div class="grupo"><button id="bres">Resultados de la votación</button><button id="bcor">Correos</button></div>
  <div class="grupo"><b>Tipo</b><span id="cats"></span></div>
  <div class="grupo"><b>Estilo</b><span id="ests"></span></div>
  <div class="grupo"><b>Tamaño</b><span id="tams"></span></div>
  <div class="info" id="info"></div>
</div>
<div class="res" id="res" hidden></div>
<div id="marco"><iframe id="v"></iframe></div>
<script>
const DATA = /*__DATOS__*/null;
const VOTOS = /*__VOTOS__*/null;
const TAMS = [['Escritorio','100%'],['Tablet','768px'],['Celular','375px']];
let ci = 0, ei = 0, ti = 0;
const $ = id => document.getElementById(id);
function pintaRes(){
  const V = VOTOS, r = $('res'); r.replaceChildren();
  const h = (t,c,...k)=>{const e=document.createElement(t); if(c) e.className=c; k.flat().forEach(x=>e.append(x)); return e};
  const est = DATA.categorias[0].estilos, claves = est.map(x=>x.clave), nom = Object.fromEntries(est.map(x=>[x.clave,x.nombre]));
  const TOT = V.respuestas;
  r.append(h('h2',0,'Resultados de la votación'), h('p','s', TOT+' personas respondieron (al '+V.corte+'). Los votos son anónimos.'));
  // 1) estilo general: barras
  r.append(h('h3',0,'¿Qué estilo prefieren en general?'));
  const mx = Math.max(...claves.map(k=>V.general[k]||0));
  const barras = h('div','barras');
  claves.slice().sort((a,b)=>(V.general[b]||0)-(V.general[a]||0)).forEach(k=>{
    const n = V.general[k]||0, gana = n===mx && n>0;
    const fila = h('div','fila'+(gana?' gana':''), h('div','et', h('b',0,k), ' '+nom[k]), h('div','pista', Object.assign(h('div','rel'),{style:'width:'+Math.round(100*n/TOT)+'%'})), h('div','num', n+(n===1?' voto':' votos')));
    barras.append(fila);
  });
  r.append(barras);
  // 2) por tipo: tarjetas
  r.append(h('h3',0,'Favorito por tipo de correo'));
  const grid = h('div','tarjetas');
  V.categorias.forEach(c=>{
    const m = Math.max(...claves.map(k=>c.favs[k]||0)), total = claves.reduce((a,k)=>a+(c.favs[k]||0),0);
    const lista = claves.filter(k=>c.favs[k]).sort((a,b)=>c.favs[b]-c.favs[a]);
    const chips = lista.length ? lista.map(k=>h('span','chip'+(c.favs[k]===m?' top':''), k+' · '+nom[k]+'  ×'+c.favs[k])) : [h('small',0,'Sin votos')];
    grid.append(h('div','tarjeta', h('div','tt',c.nombre), h('div','chips',...chips), h('small',0,total+' de '+TOT+' marcaron favorito')));
  });
  r.append(grid);
  // 3) calificaciones
  r.append(h('h3',0,'Calificaciones (1 a 5)'), h('small',0,'Promedio y, entre paréntesis, cuántas personas calificaron. Solo calificaron 3 de 5.'));
  const t = h('table'); t.append(h('tr',0,...['Tipo',...claves.map(k=>k+' · '+nom[k])].map(x=>h('th',0,x))));
  V.categorias.forEach(c=>{
    const tr = h('tr',0,h('td',0,c.nombre));
    claves.forEach(k=>{const a=c.cal[k]; const td=h('td',0,a?a.prom.toFixed(1)+' ('+a.n+')':'·'); if(a) td.style.background='rgba(71,221,210,'+(0.1+0.5*(a.prom-1)/4)+')'; tr.append(td)});
    t.append(tr);
  });
  r.append(t);
  if(V.nota) r.append(h('p','s',V.nota));
}
function pinta(){
  $('res').hidden=!VOTOS; $('bres').hidden=!VOTOS; $('bcor').hidden=!VOTOS; if(VOTOS && !$('res').childNodes.length) pintaRes();
  $('bres').onclick=()=>$('res').scrollIntoView({behavior:'smooth'});
  $('bcor').onclick=()=>$('marco').scrollIntoView({behavior:'smooth'});
  $('tams').replaceChildren(...TAMS.map((x,i)=>{const b=document.createElement('button');b.textContent=x[0];b.setAttribute('aria-pressed',i===ti);b.onclick=()=>{ti=i;pinta()};return b}));
  $('v').style.setProperty('--ancho',TAMS[ti][1]);

  const c = DATA.categorias[ci], e = c.estilos[ei];
  $('cats').replaceChildren(...DATA.categorias.map((x,i)=>{const b=document.createElement('button');b.textContent=x.nombre;b.setAttribute('aria-pressed',i===ci);b.onclick=()=>{ci=i;pinta()};return b}));
  $('ests').replaceChildren(...c.estilos.map((x,i)=>{const b=document.createElement('button');b.textContent=x.clave+' · '+x.nombre;b.setAttribute('aria-pressed',i===ei);b.onclick=()=>{ei=i;pinta()};return b}));
  $('info').textContent = e.descripcion + '  (flechas ←→: estilo)';
  const html = e.html.replace(/<img([^>]*?)src=""([^>]*?)data-img="([^"]+)"/g,(m,a,b,k)=>'<img'+a+b+'src="'+DATA.imgs[k]+'" data-img="'+k+'"');
  $('v').onload=()=>{const d=$('v').contentDocument; $('v').style.height=(d.documentElement.scrollHeight+4)+'px'};
  $('v').srcdoc = '<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#e9edf3}</style></head><body>'+html+'</body></html>';
}
document.addEventListener('keydown',ev=>{
  const n=DATA.categorias.length, m=DATA.categorias[ci].estilos.length;
  if(ev.key==='ArrowRight')ei=(ei+1)%m; else if(ev.key==='ArrowLeft')ei=(ei+m-1)%m;
  else if(ev.key==='PageDown'&&ev.altKey)ci=(ci+1)%n; else if(ev.key==='PageUp'&&ev.altKey)ci=(ci+n-1)%n; else return;
  pinta();
});
pinta();
</script></body></html>"""


def generar(salida: Path, votos: Path | None = None):
    datos = json.dumps(ev.datos_pagina(), ensure_ascii=False).replace("</", "<\\/")
    v = json.dumps(json.loads(votos.read_text(encoding="utf-8")), ensure_ascii=False).replace("</", "<\\/") if votos else "null"
    salida.write_text(PAGINA.replace("/*__DATOS__*/null", datos).replace("/*__VOTOS__*/null", v), encoding="utf-8")
    print("Visor:", salida.resolve(), f"({salida.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    # python visor.py [salida.html] [votos.json]  (votos.json es opcional: agrega la sección de resultados)
    generar(Path(sys.argv[1] if len(sys.argv) > 1 else "visor.html"), Path(sys.argv[2]) if len(sys.argv) > 2 else None)
