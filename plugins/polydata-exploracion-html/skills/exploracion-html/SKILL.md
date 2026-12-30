---
name: exploracion-html
description: Arma HTML de exploración con el formato de la UT1 de Polydata (comparativas de versiones, exploración de datos, diagnóstico de modelos, explicación de métodos, tutoriales dinámicos en láminas, propuestas y acuerdos, preparación de reuniones, bitácoras de cambios), en página para leer o en láminas para proyectar. Úsalo siempre que alguien pida un HTML, una página, un reporte visual o "algo para enseñar/explorar" sobre un proyecto, un modelo o unos datos, aunque no diga "exploración", y cuando pidan unas láminas o una presentación en HTML para una reunión. También cuando pidan agregar un tipo nuevo de HTML a este skill.
---

# HTML de exploración (UT1)

Un HTML de exploración es **un solo archivo** que se abre en el navegador y responde **una pregunta o un propósito**. Cada propósito tiene su esqueleto, en `tipos/`. Cualquier tipo se puede armar como **página** (para leer) o como **láminas** (para proyectar), según `formatos/`.

## Paso 1. Preguntar antes de escribir

Haz estas preguntas **juntas, en una sola ronda** (con la herramienta de preguntas si está disponible). Si la petición ya contesta alguna, no la repitas.

1. **¿Para qué es?** Ofrece los tipos de la tabla de abajo como opciones, más "otro".
2. **¿Cómo se va a ver?**
   - **Página**: se lee sola, con scroll, tablas completas y filtros. Es la opción por defecto.
   - **Láminas**: se proyecta en una reunión y se avanza en orden. Lee además `formatos/laminas.md`.
   
   Si la petición dice "presentación", "láminas", "diapositivas" o "para proyectar", ya es láminas (ojo: "Preparación de reunión" es para llegar preparado, no para proyectar; va en página salvo que la pidan en láminas). **Explicación dinámica** siempre va en láminas y no hace falta preguntar.
3. **¿Muestra datos?**
   - **No, es conceptual** (explicar un método, preparar preguntas). Sigue sin datos.
   - **Sí, te paso los archivos**: CSV, Excel, parquet, salida de un repo. Pide la ruta.
   - **Sí, pero hay que leerlos de otro lado**: base de datos, OneDrive, un endpoint o un notebook. Pide **dónde están y cómo se leen** (tabla, consulta, archivo, credenciales que ya tenga configuradas la persona). No adivines la fuente.
   - **Sí, te los pego aquí.**
4. **¿Para quién es?** Interno (equipo de Polydata) o cliente. Esto cambia el tono, cuánto detalle técnico se muestra y si se pueden incluir nombres de personas o clientes.
5. **¿Qué imagen lleva?** Pregúntalo al final de la ronda:
   - **Imagen de Polydata**: logo, colores y tipografías corporativas (skill `polydata-identidad`). Si es para cliente, pon esta opción primero, como recomendada.
   - **Uso personal**: la paleta de colores que la persona elija (que te la diga, o propón dos o tres).
   
   Recuérdale que **puede cambiarlo a la imagen corporativa cuando quiera**: basta con pedirlo.

Si el propósito es "otro", ve al final: **Tipo nuevo**.

## Tipos

| Tipo | Úsalo cuando… | Archivo |
|---|---|---|
| Comparativa | Hay dos o más versiones de algo para poner lado a lado (modelo vs. persona, v16 vs. v24, con y sin un cambio) | `tipos/comparativa.md` |
| Exploración de datos | Hay una pregunta sobre los datos ("¿a qué distancia están los clientes semanales?") | `tipos/exploracion-datos.md` |
| Diagnóstico de modelo | Un modelo da resultados raros y hay que explicar por qué y qué cambiar | `tipos/diagnostico-modelo.md` |
| Explicación de método | Hay que enseñar cómo funciona un algoritmo o un cálculo | `tipos/explicacion-metodo.md` |
| Explicación dinámica | Hay que enseñar un módulo o tablero completo en láminas, con simuladores y diagramas interactivos (tutorial para cliente o equipo nuevo) | `tipos/explicacion-dinamica.md` |
| Propuestas y acuerdos | Seguimiento por módulo: qué hay hoy, qué se propuso, qué falta acordar | `tipos/propuestas-acuerdos.md` |
| Preparación de reunión | Llegar a una reunión con contexto y preguntas (versión interna o para el cliente) | `tipos/preparacion-reunion.md` |
| Bitácora de cambios | Contar un rediseño o una iteración: antes y después, qué se probó, qué se decidió | `tipos/bitacora-cambios.md` |

Lee **solo** el archivo del tipo elegido. Cada uno trae: cuándo usarlo, preguntas extra, esqueleto de secciones y componentes típicos. Si el formato es láminas, lee también `formatos/laminas.md`: el tipo dice qué se cuenta y el formato cómo se reparte en pantallas.

## Paso 2. Datos

- **Nunca inventes un número.** Si falta un dato, pon `por confirmar` en su lugar y agrégalo a la sección final de pendientes.
- Procesa los datos con un script (Python o lo que use el repo) y **mete en el HTML solo lo que se muestra**: agregados o la tabla ya filtrada, como un JSON dentro de `<script>`. No metas el archivo crudo completo.
- Pon en el encabezado **de dónde salen los datos y la fecha de corte** (archivo, tabla o consulta), en texto chico.
- Si el HTML es **para cliente**, pregunta antes de incluir nombres de personas, datos de otros clientes o costos internos.
- Guarda el script junto al HTML o en el repo, para poder regenerarlo cuando cambien los datos.
- Patrón que funciona: una **plantilla HTML** (`_plantilla_<tema>.html`) con un marcador `/*__DATOS__*/null`, y un **script** que lee los datos, arma el JSON y escribe el HTML final. Así se cambia el diseño sin tocar los datos y al revés.
- **Las cifras del resumen y de los hallazgos se calculan en el JS a partir del JSON**, no se escriben a mano en el texto. Si los datos cambian, el texto cambia solo.
- Usa el entorno de Python del repo de donde salen los datos (su `.venv`), no el Python del sistema.
- Antes de armar, revisa cómo se construyen los datos en el código del repo (qué periodo cubre cada fuente, qué se suma con qué). Lo que descubras va en "Los datos" o en "Por confirmar".

## Paso 3. Reglas comunes de formato

**Contenido**
- El `h1` dice el hallazgo o la pregunta, no el tema. "¿A qué distancia están los clientes de mayor frecuencia?", no "Análisis de distancias".
- Los `h2` también son afirmaciones o preguntas en español sencillo: "El optimizador le quita casi todo a TV abierta".
- **Primero el resultado, luego el detalle.** Arriba van los números clave o la conclusión; las tablas largas y las listas de clientes, al final.
- Cierra con una sección de **"Por confirmar"** o **"Siguientes pasos"** cuando haya algo abierto.
- Siglas: la primera vez, escritas completas o con tooltip. Si es interno, se puede agregar un glosario al final.

**Técnica**
- **Un solo archivo** `.html`: CSS y JS dentro. Externo solo: Google Fonts, y Leaflet (desde unpkg o cdnjs) si hay mapas.
- **Colores e identidad (regla para todo lo visual: HTML, gráficas, diagramas):** sigue la respuesta a la pregunta 5. Con imagen de Polydata, usa el skill `polydata-identidad` (reglas para web). Para uso personal, usa la paleta elegida en todo el archivo, y aun así cuida el contraste y el modo oscuro. Si después la persona pide la imagen corporativa, cambia solo las variables de color, las fuentes y el encabezado, sin tocar el contenido. Define los colores como variables en `:root`, con **modo oscuro** en `@media (prefers-color-scheme: dark)`.
- **Página:** ancho máximo de lectura de 980 a 1100 px, centrado, con margen lateral de 16 px en celular. **Láminas:** lienzo fijo de 960 × 540 escalado a la ventana (ver `formatos/laminas.md`); las reglas de tablas largas, filtros y `<details>` de abajo son solo para página.
- **Gráficas:** SVG hecho a mano, con tooltip al pasar el mouse y leyenda arriba. Evita librerías pesadas de gráficas si un SVG basta. Un SVG con `viewBox` ancho (por ejemplo 1000) encoge el texto en pantallas angostas: usa 16 px dentro de esos SVG para que no baje de 12 px.
- **Mapas:** Leaflet, con puntos coloreados por categoría y leyenda. **No uses `L` como nombre de variable** (por ejemplo, para un margen): tapa a Leaflet y el mapa falla con `L.circleMarker is not a function`.
- **HTML para cliente con imagen de Polydata:** encabezado azul marino con el monograma "pd", el nombre o logo del cliente y el tema, según `polydata-identidad`. Si no tienes el logo del cliente, pon su nombre en texto y avísale a la persona.
- **Tablas:** encabezado con fondo de color, números alineados a la derecha (`font-variant-numeric: tabular-nums`), scroll horizontal en celular, y filtro o buscador si pasan de unas 30 filas.
- **Detalle opcional** en `<details>` (por ejemplo, el calendario por cliente o el desglose por semana).
- Nombre de archivo: `AAAA-MM-DD_tema-corto.html`, en la carpeta `docs/` del proyecto.

## Paso 4. Revisar antes de entregar

- Revisa en el visor integrado que no haya errores en consola, que se vea bien en modo claro y oscuro, y en ancho de celular. En láminas, revisa además que ninguna lámina tenga scroll y que se pueda avanzar con flechas y en pantalla completa.
- Revisa que cada número que aparece salga de los datos o diga `por confirmar`.

## Paso 5. Entregar: dónde está y cómo verlo

Antes de armar, dile a la persona **dónde vas a guardar el HTML** (ruta completa). Al terminar:

1. **Ábrelo en su navegador predeterminado**, no solo en el visor integrado: ahí se ve mucho mejor (fuentes, mapas, ancho completo).
   - Windows: `start "" "<ruta>.html"`
   - Mac: `open "<ruta>.html"`
   - Linux: `xdg-open "<ruta>.html"`
2. Dile, en pocas líneas:
   - La **ruta** del archivo, como liga, para que lo encuentre después o lo comparta.
   - **De dónde salieron los datos** y qué quedó **por confirmar**.
   - Que si algo no le gusta, **te lo escriba con sus palabras** y lo cambias. Dale 3 o 4 frases de ejemplo que encajen con lo que armaste, por ejemplo:
     - "Pon el mapa antes de la tabla."
     - "Cambia la gráfica de barras por una de líneas por mes."
     - "Quita la sección de casos a revisar, no hace falta."
     - "Agrega un filtro por oficina de ventas."
     - "Hazlo más corto, es para el cliente: deja solo el resumen y el mapa."
     - "Los colores de las dos versiones se confunden, usa otros."
3. Después de cada cambio, vuelve a abrirlo en el navegador (o pídele que recargue la pestaña).

## Tipo nuevo

Si el propósito no encaja en ningún tipo:

1. Propón un esqueleto de secciones siguiendo las reglas comunes, y confírmalo con la persona antes de armar.
2. Arma el HTML.
3. Al final pregunta: **"¿Lo guardo como tipo nuevo para que otros lo usen?"** Si dice que sí, copia `tipos/_plantilla.md` a `tipos/<nombre>.md`, llénalo con lo que funcionó y agrega una fila a la tabla de **Tipos** de este archivo.

También se puede pedir directo: "agrega este HTML como tipo nuevo". En ese caso, lee el HTML, saca su esqueleto de los `h1`/`h2`/`h3` y sus componentes, y llena la plantilla. **No copies datos del HTML al tipo**: solo la estructura.
