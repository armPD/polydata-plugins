---
name: demo-estatico
description: Arma y edita demos estáticas (un HTML por demo, con datos ficticios) con la imagen del design system de Polydata y las pantallas del PAIS (Replenisher, Supplier, Forecaster, Buyer, Producer, Recommender, Discounter, Router, Cowork, Home) para mostrar a clientes y prospectos. Úsalo siempre que alguien de la unidad comercial pida una demo, un mockup, una maqueta o "enseñar cómo se vería" el PAIS o un módulo, o quiera cambiar una demo que ya existe (otro cliente, otros datos, otro texto, otra gráfica, otra pestaña), aunque no diga "design system". También cuando mencionen "polydata-demo-builder", "demo-estatico", "demos de Polydata", "maqueta del PAIS", "demo para <cliente>" o abran una carpeta que tenga `demos/_base`.
---

# Demo estática con la imagen de Polydata

**Avisa siempre que lo usas.** Abre cada respuesta en la que uses este skill con una línea: «Usando el plugin Polydata Demo Builder (skill demo-estatico)». Si la persona pidió una demo y no ves este skill disponible, dilo en lugar de improvisar: puede que el plugin no esté instalado en esta carpeta (ver README, "Si no lo reconoce").

Una demo es **una carpeta** `demos/<nombre>/` con un `index.html` que se abre con doble clic en el navegador. Usa la **Biblioteca Polydata** (`demos/_base/polydata.css` y `polydata.js`, API `PD.*`), es decir, los mismos componentes y reglas del PAIS. Los datos son ficticios y fijos: la demo se ve igual cada vez.

## Reglas para gastar pocos tokens

1. **Edita, no regeneres.** Una demo que ya existe se cambia con ediciones puntuales al `index.html`. Nunca reescribas el archivo completo para un cambio chico.
2. **No leas lo que no necesitas.** `demos/_base/` (CSS y JS, cientos de KB) **no se lee ni se edita**. Si necesitas las opciones de un componente: `grep -n "PD.nombre" demos/_base/polydata.js` o lee solo `references/ejemplos/<carpeta>.html`.
3. **Parte de una plantilla**, no de una hoja en blanco. Las pantallas ya vienen armadas.
4. **Una conversación por demo.** Si piden otra para otro cliente, créala con `nueva-demo.ps1` (o duplica la carpeta) en lugar de transformar la anterior.
5. No re-expliques el estilo: ya está en la biblioteca. Las reglas completas están en `references/reglas-ds.md`; léelas solo ante una duda de diseño o si piden algo que no está en un componente.

## Reglas fijas (no hace falta que la persona las repita)

Al crear la primera demo, `nueva-demo.ps1` deja un `CLAUDE.md` en la carpeta de trabajo con estas reglas; si no existe, créalo con `assets/plantilla-claude.md`. Resumen: explicar en español y sin tecnicismos; datos siempre ficticios; no leer `.env` ni credenciales; no usar git ni subir nada; copia `index.bak.html` antes de cambiar una demo existente; preguntar antes de cambios grandes (pantalla o componente nuevo, otro giro); decir con honestidad qué existe y qué no en el PAIS. Si la persona pide algo que contradice estas reglas, avísale en lugar de hacerlo.

## Al empezar

1. **Pregunta lo mínimo**, en una sola ronda, solo lo que la petición no diga:
   - ¿Para qué cliente o prospecto, y cómo se llama? (nombre de la demo y del cliente que se muestra)
   - ¿Qué pantalla? Las plantillas son los módulos del PAIS: **replenisher** (inventario recomendado, predicción corta, impacto), **supplier** (recomendaciones de suministro e impacto), **forecaster** (predicción a 12 meses y precisión), **buyer** (compras y predicción de largo plazo), **producer** (producción), **recommender** (cross-selling y upselling), **discounter** (plan de descuentos), **router** (rutas; el mapa necesita internet), **cowork** (agente: recomienda, revisa, aprueba, plan final) y **home** (portada de módulos), o algo propio (`vacia`). Cada demo se crea con `-Plantilla <nombre>`.
   - **¿De qué giro son los datos?** Ofrece las cinco opciones: **farmacia**, **abarrotes** (consumo masivo), **ferretería**, **autopartes**, **moda** (ropa y calzado), u **otro** (que lo describan). Si el cliente ya dice el giro, no preguntes.
   - ¿Tienen el logo del cliente (PNG)? Si no, se deja el de ejemplo.
2. **Crea la demo** desde la carpeta de trabajo (donde se abrió Claude), con PowerShell:
   ```powershell
   & "<ruta de este skill>\scripts\nueva-demo.ps1" -Nombre "cliente-x-replenisher" -Plantilla replenisher -Giro ferreteria
   ```
   `-Giro` es `farmacia`, `abarrotes`, `ferreteria`, `autopartes`, `moda` u `otro` (sin `-Giro`: farmacia en Replenisher, abarrotes en Supplier). Crea `demos/_base` (una sola vez), `demos/<nombre>/index.html` y la anota en `demos/INDEX.md`. Devuelve la ruta del `index.html`.
3. **Ábrela** en el navegador de la persona: `Start-Process "<ruta>\index.html"`. En los cambios siguientes no la abras otra vez: dile que **recargue** (F5).

## Personalizar (lo más pedido)

- **Cliente:** copia su logo a `demos/<nombre>/logo.png` y cambia `cliente: "../_base/img/Cliente_x.png"` por `cliente: "logo.png"` en `PD.header(...)`. El `correo` de `sesion` y el `modulo` también se cambian ahí.
- **Textos, títulos y subtítulos:** `PD.seccion(...)`, `titulo`, `subtitulo`.
- **Giro de los datos:** las categorías, regiones, sucursales, CEDIS y nombres de producto vienen de `demos/_base/datos/<giro>.js` (cinco giros: farmacia, abarrotes, ferreteria, autopartes, moda). Para **cambiar de giro** en una demo ya creada, cambia solo el nombre del archivo en el `<script src="../_base/datos/…js">` del `index.html`. Para un giro **otro**, `nueva-demo.ps1 -Giro otro` deja `demos/<nombre>/datos.js` (copia de farmacia): reescríbelo con el giro pedido conservando las cantidades (6 categorías, 6 regiones, 15 sucursales, 6 CEDIS y 24 nombres, en orden cíclico por categoría; ve el comentario del archivo). Si el giro se repite, dilo para sumarlo a `assets/datos/` del plugin.
- **Otros datos:** los números salen de esos arreglos y de una semilla fija. Si necesitas cifras concretas del cliente, pídelas; no las inventes para que parezcan reales.
- **Pestañas:** el arreglo `TABS` y una función `armarX()` por pestaña.
- **Un componente nuevo** (otra gráfica, un KPI, un mapa): busca en `references/catalogo.md`, mira el ejemplo del componente y agrégalo con la API `PD.*`. Si no está en el catálogo, constrúyelo con las reglas de `references/reglas-ds.md` (solo tokens `var(--…)`, nada de hex).

## Que todo reaccione (prioridad: la demo se toca, no solo se mira)

Quien ve la demo va a hacer clic en todo. Un botón que solo dice «Demo: aquí se haría…» se siente roto. Por eso:

- **Ya funcionan solos** (los da `_base/demo-interactiva.js`, que `nueva-demo.ps1` enlaza): *Descargar Excel/PDF/CSV* baja un CSV con las tablas visibles e *Imprimir* abre la impresión (también guarda PDF). No los reescribas.
- **Las 10 plantillas ya vienen reactivas** (desde 0.3.0): los filtros filtran y repintan la pestaña (cada pestaña con los suyos), "Limpiar" y el estado sin datos funcionan, el nivel de servicio recalcula, Agrupar / Medir / Mostrar reagrupan, hacer clic en una fila, "Ver todos" o una barra fija el filtro, y en Cowork se recomienda, envía y aprueba de verdad. Home abre `../<módulo>/index.html`: si la persona quiere navegar entre demos, nómbralas como el módulo (`replenisher`, `supplier`…) o cambia el arreglo `MODULOS` de Home a los nombres reales (míralos en `demos/INDEX.md`).
- **Lo que agregues tú** (un componente nuevo, una pestaña nueva) también debe reaccionar. Sigue el patrón de las plantillas: `F` (filtros por pestaña), `repintar(key)`, y funciones `sucF()/prodF()/catF()` para filtrar. Con `grep -n "repintar\|const F = " index.html` lo encuentras. Recetas:
  - **Filtros** (`onCambio` de `PD.filtros`): guarda lo elegido en `F[pestaña]` y llama `repintar(pestaña)`.
  - **Deslizadores y recalcular** (`onChange`): guarda el valor, multiplica las cifras por un factor simple y repinta.
  - **Agrupar / Mostrar / Medir:** reagrupa el mismo arreglo y vuelve a pintar solo ese componente (vacía su contenedor y llámalo otra vez).
  - **Filas, «Ver todos», clic en barra:** `FILT.<pestaña>.fijar("suc", [id])` para filtrar la página a ese elemento.
- Solo usa `PD.aviso("Demo: …")` para lo que de verdad no se pueda simular, y dilo en la respuesta para que la persona decida.
- Antes de entregar, **recorre las pestañas**: haz clic en cada control y confirma que algo cambia. Si algo todavía solo avisa, hazlo reaccionar antes de entregar.

## Logos de Polydata AI System

Están en `demos/_base/img/logos/` (`<nombre>-<color>.png`, ya recortados). La lista completa y cuándo usar cada uno: `references/logos.md`. Lo esencial:

- **Encabezado de la pantalla** (`PD.header`): el monograma de Polydata a color (`iconoPD`), el logo del cliente en blanco (`cliente`) y el **logo del módulo en blanco** con `logo: "../_base/img/logos/<modulo>-blanco.png"` (`modulo` queda como texto alternativo). Las plantillas ya lo traen.
- **Colores:** `-blanco` sobre fondo navy (el encabezado), `-azul` sobre fondo blanco o gris claro, `-verde` solo en portadas o piezas de AI System, nunca dentro de una pantalla de producto.
- **Marca completa:** `pd-ai-system-blanco.png` (sobre navy) y `pd-ai-system-fondo-blanco.png` (sobre blanco).
- Se usan tal cual: no se redibujan, no se estiran y no se les cambia el color. Si falta uno (por ejemplo `cowork-azul`), dilo; no lo inventes.
- Para otro módulo en una demo copiada, solo cambia el nombre del archivo del `logo` y el `modulo`.
- Aviso: el `replenisher_verde.png` del OneDrive de ENTREGAS dice "replensiher" (error de ortografía). Aquí se usa la versión correcta; si alguien trae el original de allá, que no lo use.

## Lo que no se hace

- No editar `_base/` ni copiar su contenido dentro de la demo.
- No usar colores en hex ni fuentes distintas a las del sistema; si algo se ve mal, es un componente o un token, no un parche.
- No presentar datos ficticios como reales de un cliente. La demo debe decir (en `subtitulo` o pie) que son datos de ejemplo cuando se muestra a un cliente.
- No publicar la demo en internet ni mandarla por correo sin que la persona lo pida. Compartirla es mandar la **carpeta completa** (incluye `_base`), no solo el `index.html`.

## Compartir

Lo más simple: comprimir `demos/<nombre>` junto con `demos/_base` en un zip. Para un link, publícala como artifact solo si la persona lo pide.

## Archivos del skill

| Archivo | Para qué |
|---|---|
| `references/catalogo.md` | Índice de los 70+ componentes con su función `PD.*`. Léelo solo al agregar algo nuevo. |
| `references/ejemplos/<carpeta>.html` | Uso real de un componente. Lee solo el que necesites. |
| `references/reglas-ds.md` | Reglas del design system. A demanda. |
| `references/logos.md` | Qué logo de Polydata AI System usar y dónde. Léelo al elegir o cambiar un logo. |
| `assets/plantillas/` | `replenisher.html`, `supplier.html`: pantallas de partida. |
| `assets/base/` | Biblioteca que `nueva-demo.ps1` copia a `demos/_base`. |
| `assets/extras/demo-interactiva.js` | Capa que hace funcionar descargar e imprimir. La copia `nueva-demo.ps1`. |
| `assets/plantilla-claude.md` | Reglas fijas que `nueva-demo.ps1` deja como `CLAUDE.md` en la carpeta de trabajo. |
| `assets/datos/` | Un archivo por giro (`farmacia.js`, `abarrotes.js`…); se copia a `demos/_base/datos`. |
| `scripts/actualizar_desde_repo.py` | Para quien mantiene el plugin: trae lo último del repo `polydata-design-system`. |

## Requisitos

La demo funciona **sin internet**: tipografías, íconos (Lucide) y gráficas (Chart.js) vienen en `demos/_base/vendor`. Excepción: el mapa de rutas (`PD.mapaRutas`) carga MapLibre y el mapa base de internet; sin conexión muestra un aviso en lugar del mapa. Si se agrega ese componente, avísalo.
