Polydata es una marca de azul marino sobre fondo blanco, con tres acentos que identifican los ejes de la solución. Este sistema tiene dos partes que no se mezclan: **Diseño web** (aplicaciones, agentes, dashboards y sitios; componentes del grupo "Web") y **Presentaciones** (todas, con la plantilla de PowerPoint Tema_Propuestas; componentes del grupo "Presentación"). Las secciones de abajo dicen a cuál pertenece cada regla; si no lo dicen, son comunes a las dos.

Este sistema se mantiene en el repo [polydata-design-system](https://github.com/PolyDataOrg/polydata-design-system): los cambios se hacen ahí y de ahí se publica. No lo edites aquí.

## Diseño web

Todo lo que sigue hasta "Presentaciones" es de diseño web.

## Marca

- En un producto para un cliente, el nombre y el logo del cliente van al frente y Polydata firma con el monograma `monograma-pd` de `assets/Logos`.
- Abre cada pantalla con el componente `Encabezado`: barra fija en `navy`, monograma a color, separador tenue, logo del cliente en blanco y nombre del producto en blanco. El nombre cambia en cada producto.
- No uses barra de pie, motivo de cuadros ni títulos de 54 pt; son de las láminas.
- Usa los logotipos de `assets/Logos` tal cual; no los redibujes. La "y" bicolor se conserva siempre. Sobre `navy` va el monograma a color.

## Color

- Usa solo los tokens de color; no escribas hex en el CSS. Las transparencias salen de `color-mix()` sobre un token.
- Un significado lleva el mismo color en toda la interfaz, y dos significados distintos no comparten color.
- Texto, títulos, encabezado, encabezados de tabla y botón principal en `ink` (`navy`). Texto secundario y ejes de gráficas en `ink-muted`.
- Fondo de página y tarjetas en `white`. Paneles, burbuja del usuario y hover de fila en `surface`. Líneas y bordes en `border` y `border-soft`.
- Foco de teclado (Tab) en `focus` (`sky`), como anillo; nunca como texto ni como hover.
- Hover solo en lo que se puede hacer clic: el fondo pasa a `hover-bg` y el borde a `hover-border`; el botón principal y el encabezado de tabla pasan a `navy-hover`. Lo que no se puede hacer clic no cambia. Excepción: las filas de tabla siempre se resaltan en `hover-bg` al pasar el mouse, aunque no abran nada, para seguir la fila que se está leyendo.
- Enlaces en `link` (`royal`). Acento en texto corto en `accent-text` (`crimson`). El azul cielo y el magenta no llegan a 4.5:1 como texto.
- Valor editado por el usuario: borde `edited-border`, fondo `edited-bg` y texto `edited-text`. Valor base o de referencia en `base-ref`. No resaltes valores con magenta: se lee como error.
- Estados en `status-ok`, `status-info`, `status-warning` y `status-error`, siempre con una palabra o un ícono además del color. Su fondo suave es `status-*-bg` (píldoras, íconos, alertas) y en gráficas de reparto se rellena con `status-*-fill`. Una oportunidad o sugerencia va en tinte (`tint-bg`, `tint-text`).
- Color por eje: `axis-planning` (Forecaster, Buyer, Producer), `axis-operations` (Replenisher, Supplier, Router) y `axis-growth` (Pricer, Recommender). Color por fase: `phase-config`, `phase-impl` y `phase-ops`.
- Series de gráficas en el orden `series-1` a `series-8`; `series-7` (gris) se reserva para histórico o base.
- Cada cifra lleva el color de su papel, igual en tablas y gráficas: dato duro (real, histórico) en `data-actual` / `data-actual-line` (navy); predicción, que es todo lo que calcula el modelo (pronóstico, óptimo, recomendado), en `data-forecast` (royal) con línea punteada `data-forecast-line` (sky); comparación (diferencia contra el real, año anterior: lo que no sale del modelo) en `data-compare` (gris, neutro) con línea `data-compare-line`. Los papeles van antes que el orden de series.
- El verde ya no se usa en ningún recurso de marca (desde diciembre de 2026). El logotipo de AI System y los nombres de módulo van en blanco sobre fondo oscuro (`navy`, `turquoise`) y en `turquoise` sobre fondo blanco.

## Tipografía

- En la interfaz, títulos y botones en `font-display` (Space Grotesk, de Google Fonts) y texto y números de tablas en `font-text` (fuente del sistema). No las cambies por otra familia ni uses Bahnschrift en la interfaz.
- Bahnschrift en negritas (`presentation-title`; sustituye a DIN Pro Bold, que ya no se usa) y Avenir Next LT Pro (`presentation-text`) son las tipografías de las presentaciones, no de la web. Andante Display Bold Italic es solo para el título de una lámina dedicada a un módulo de AI System, y solo cuando se pida expresamente.
- Identificadores (SKU, ID de cliente, número de fila, escenario) en `font-mono` (JetBrains Mono, de Google Fonts) con los estilos `id` e `id-strong`. Las cifras y los KPIs no van en mono: van en `font-text` con cifras tabulares.
- Texto base en `body` (14 px). Nunca uses menos de 12 px (`caption`), incluidas tablas, encabezados de tabla, paginadores, etiquetas, leyendas y gráficas.
- Peso máximo 700 en títulos, etiquetas y cifras; no uses 800 ni 900.
- Escala de títulos: `title-page` (28 px) para la pantalla, `title-section` (24 px) para secciones de la página, `title-panel` (16 px) dentro de paneles y tarjetas: navy, negritas, sin mayúsculas. Un dato de contexto, como el periodo, va debajo en `caption` gris.
- Etiquetas de sección en mayúsculas ("Filtros") en `label`, navy. La etiqueta corta de inicio de un agente ("Capa agéntica") usa `eyebrow` en `accent-text`, y solo ahí.

## Sombras y degradados

- Tarjetas, KPIs, tablas y botones van sin sombra: se separan con borde `border-soft` (o el relleno `navy` del botón principal).
- Solo lo que flota encima de la página lleva sombra: menús, popovers y tooltips grandes con `shadow-float`; modales y cajones con `shadow-modal`.
- Nada de degradados: un acento va en un color sólido (por ejemplo, la tarjeta destacada en `navy`).
- Lo que no se puede hacer clic no reacciona al pasar el mouse: ni sombra, ni movimiento, ni cambio de borde.

## Íconos

- Usa un solo set lineal, Lucide, con trazo de 1.5 px igual en todos los tamaños. Nada de emojis ni caracteres sueltos como íconos. Un ícono que no pertenece a un eje usa un color de la paleta principal.

## Componentes

Para armar una página web, usa los componentes en código de [Biblioteca Polydata](https://claude.ai/artifact/PNFEPJ8hQ3Hw1irtu8vaBL) (`polydata.css` y `polydata.js`, API `PD.*`): cada uno ya cumple estas reglas. Las previews de aquí son la referencia visual; si un componente no está en la biblioteca, constrúyelo con estas reglas. Si algo no coincide, mandan estas reglas.

El código real está en esos dos archivos, no en las previews: no reescribas los componentes a partir de ellas. Si no puedes abrir la biblioteca, clona el repo [polydata-design-system](https://github.com/PolyDataOrg/polydata-design-system) y usa `biblioteca/componentes/polydata.css` y `biblioteca/componentes/polydata.js`; cada componente trae su `demo.html` en `biblioteca/componentes/<nombre>/`.

Si al armar el front te falta algo o necesitas cambiarlo, no lo resuelvas dentro del front. Sigue este orden:

1. Verifica que puedes ver y clonar el repo. Si no puedes, detente y avisa a quien mantiene el repo: no improvises el componente en el front.
2. Revisa el catálogo de la biblioteca y la lista de componentes de [CONTRIBUIR.md](https://github.com/PolyDataOrg/polydata-design-system/blob/main/CONTRIBUIR.md) para confirmar que de verdad no existe.
3. Si es una forma o variante de algo que ya existe, amplía ese componente; si es nuevo, créalo. Lo que contradiga estas reglas (degradados, sombras, pulsos, tamaños menores a 12 px) no entra.
4. Desarrolla el cambio en una rama nueva, nunca directo en `main`, en `biblioteca/fuente/`, con su README, `preview.html` y `demo.html`; el formato está en CONTRIBUIR.md. Empaqueta con `empaquetar.py`.
5. Abre un pull request hacia `main` que explique qué falta y por qué. Quien mantiene el repo lo revisa, hace el merge y publica.
6. Cuando el cambio esté en `main` y publicado, continúa con el front usando el componente ya publicado.

**Si no puedes esperar a que se apruebe el PR**, no pares el desarrollo:

- Deja el PR abierto y sigue con el front usando `polydata.css` y `polydata.js` de tu rama, no una copia del componente. Márcalo en el código con un comentario `PROVISIONAL: PR <número>` donde cargues esos archivos, para que se pueda encontrar y quitar.
- Anota en el PR, o en la nota de entrega del front, qué parte del front depende de ese PR.
- GitHub avisa por correo a quien abrió el PR cuando se hace merge. Cuando llegue ese aviso, pide al agente: "revisa si el PR <número> ya se mergeó". Si ya está en `main` y publicado, cambia los archivos de la rama por los publicados y quita los comentarios `PROVISIONAL`. Si el PR cambió durante la revisión, comprueba que el front siga funcionando con la versión final.
- Si el PR se rechaza o se pide otro enfoque, ajusta el front a lo que se decida; la rama provisional no se queda como definitiva.

No dejes copias de componentes dentro del front.

- Botón principal en `navy` relleno; secundario blanco con borde `border`. En hover el principal pasa a `navy-hover` y el secundario a `hover-bg` con borde `hover-border` (`Boton`).
- Chip: píldora blanca con borde gris; el activo va en `navy` relleno (`Chip`).
- Tabla: la estructura de las tablas del PAIS (tarjeta con título, buscador y CSV; orden por columna; totales y paginador), con encabezado `navy` y texto blanco, recuadro con borde suave y esquinas redondeadas (también las del encabezado) y nada menor de 12 px (`Tabla`).
- Ayuda contextual con un ícono ⓘ y tooltip (hover y foco de teclado), no con párrafos fijos ni desplegables "¿Qué es…?". El tooltip se abre hacia donde no lo tapen elementos fijos (`Ayuda`).
- Gráficas chicas con el título fuera del recuadro, la leyenda en una línea dentro y nombres legibles al pasar el mouse, nunca nombres de columna. Las leyendas de resaltado cuentan ("Resaltado: N valores editados") y no muestran números de ejemplo.

## Interfaces de agente

- Estructura la pantalla en cuatro zonas: encabezado de marca; inicio y conversación al centro; caja de texto fija abajo con los chips de contexto y de modelo debajo; contexto editable en un panel lateral derecho, que en menos de 900 px se abre como cajón desde una pestaña junto a los chips. El panel de contexto solo va si el agente tiene un contexto que el usuario pueda editar.
- En el inicio pon una etiqueta corta, una pregunta como título ("¿Qué quieres decidir hoy?"), un párrafo que diga qué hace el agente y que las cifras salen de los modelos y no del modelo de lenguaje, y tarjetas de ejemplo con `TarjetaPregunta`.
- Muestra al usuario en burbuja `surface` a la derecha y al agente sin burbuja, con el monograma como avatar (`Mensajes`).
- El proceso siempre está visible pero plegado: el paso actual mientras trabaja, "Listo · N pasos" al terminar y una alerta si hubo error (`Proceso`).
- Pon las cifras clave arriba del texto, tomadas de los resultados de las herramientas y nunca del texto del modelo de lenguaje. Al final, un desplegable con una vista por herramienta y descarga CSV de las tablas completas.
- El contexto editable se edita de forma explícita (Editar, luego Guardar o Cancelar), marca y cuenta lo que cambió, ofrece volver al valor base solo si hace falta y avisa cuando recalcula.
- Si el agente recuerda la conversación y el usuario recarga, avísalo y ofrece continuar o empezar de nuevo; "Empezar de nuevo" pide confirmación y dice qué se borra y qué no.
- Nombra los parámetros de configuración por su efecto, con una ayuda que diga qué cambia: "Variación en la redacción" y no *temperature*; "Análisis máximos por pregunta" y no *max steps*; "Mostrar la respuesta mientras se escribe" y no *streaming*.

## Redacción

- Llama a la oferta **solución**, **sistema** o **modelos de IA**; nunca "software" ni "plataforma".
- Las fases son Configuración (nunca "desarrollo"), Implementación ARM y Operación ARM. ARM significa Actualización, Reentrenamiento y Monitoreo.
- Son 3 ejes y 8 módulos: Planeación efectiva (Forecaster, Buyer, Producer), Operación eficiente (Replenisher, Supplier, Router) y Crecimiento rentable (Pricer, Recommender). Los módulos son puntos de entrada independientes; no impliques que se contrata un eje completo.
- No muestres detalles internos (versiones, nombres de columna, identificadores): di qué pasó y deja el detalle técnico en un panel aparte. Los textos de ayuda dicen qué hace el usuario y no prometen lo que la solución todavía no hace.

## Presentaciones

Todas las presentaciones de Polydata usan la plantilla Tema_Propuestas (PowerPoint, 13.33 × 7.5 in). En estas guías una lámina mide 960 × 540 px y 1 pt = 1 px. Las reglas de la web (Space Grotesk, fuente del sistema, 14 px de texto base, bordes en lugar de sombras) no aplican aquí.

- **Tipografía**: títulos en `ppt-title` (Bahnschrift en negritas, 54 pt, `ink`) y todo lo demás en la familia `presentation-text` (Avenir Next LT Pro): `ppt-text` 16 pt para subtítulos, `ppt-body` 14 pt dentro de tarjetas, `ppt-card-title` 16 pt en negritas, `ppt-label` para etiquetas en mayúsculas. Nunca menos de 12 pt.
- **Estructura de la lámina** (`LaminaContenido`): título arriba a la izquierda, motivo de cuadros arriba a la derecha, subtítulo, contenido en tarjetas y pie `navy` con el monograma. Margen de `ppt-margin` y separación de `ppt-gap`.
- **Tarjetas**: blancas, con esquinas `ppt-radius` y sombra `card-shadow`, sin borde (`Tarjeta`). Lo que entrega la solución va en una tarjeta destacada `navy`. Cifras en `Cifra`, datos de contexto en `TiraDato`.
- **Procesos**: pasos con círculo `navy` unidos por una línea `ppt-step-line`, y fases con el color de su fase (`PasoNumerado`).
- **Casos de éxito**: píldoras `turquoise` con el nombre del módulo en blanco (`ChipModulo`), entrada con el sector (`EtiquetaSeccion`), resultados en `Cifra`.
- **Color**: los mismos tokens de la web. Texto, títulos y pie en `navy`; etiquetas de sección en `royal`; énfasis en `accent-text`. `magenta`, `turquoise` y `sky` no van como texto pequeño. El logotipo de AI System va en `turquoise` sobre fondo blanco; el nombre del módulo en la píldora `ChipModulo` va en blanco sobre `turquoise`.
- Andante Display Bold Italic es solo para el título de una lámina dedicada a un módulo de AI System, y solo cuando se pida expresamente.
- Usa los logotipos y el motivo de `assets/Logos` y `assets/Plantilla` tal cual.
