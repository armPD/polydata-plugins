# Formato láminas (para proyectar)

Cualquier tipo se puede armar en láminas en lugar de página. El **tipo** dice qué se cuenta (su esqueleto y sus componentes); este archivo dice **cómo se reparte en pantallas** para proyectarlo en una reunión, con alguien hablando encima.

**Úsalo cuando:** se va a proyectar o compartir pantalla y se avanza en orden, lámina por lámina.
**No lo uses cuando:** la persona lo va a leer sola, con tablas largas, filtros o buscador (página). Si es propuesta comercial, Kickoff, avance formal o Validación de UT, eso va con el skill `polydata-propuestas`, en pptx.

**Explicación dinámica** ya es en láminas, pero es un tutorial para recorrerlo sola: lleva índice, simuladores y permite scroll. Sigue las reglas de su tipo, no las de aquí.

## Preguntas extra
- ¿Qué tiene que llevarse el público al salir? Una a tres ideas; van en la lámina "En resumen".
- ¿Cuánto dura la exposición? Más o menos una lámina por cada 1 a 2 minutos.
- ¿Las cifras de ejemplo son reales o ilustrativas? Si son ilustrativas, la lámina lo dice.

## Cómo pasar el esqueleto del tipo a láminas
1. **Portada**: el `h1` del tipo, cliente o módulo y fecha de la reunión.
2. **Una lámina por cada `h2`** del esqueleto. Si una sección trae varias ideas (por ejemplo, tres hallazgos), una lámina por idea.
3. **El resultado va primero**, igual que en página: si el tipo abre con cifras clave o conclusión, esa es la lámina 2.
4. **Tablas largas**: en la lámina va solo lo que se comenta (las 5 a 8 filas que importan). El resto se queda fuera; si hace falta, se entrega aparte la versión en página.
5. **En resumen**: tres ideas numeradas.
6. **Cierre**: "Por confirmar" o "Siguientes pasos" del tipo, o qué se necesita del cliente.

De 8 a 14 láminas en total. Confirma la lista de títulos con la persona antes de armar.

Si lo que se cuenta es una mejora o una decisión (contexto → problema → intuición → solución → ejemplo), ese orden funciona bien sobre **Explicación de método**: contexto en 1 a 3 láminas, el problema en pasos numerados, la analogía con sus estados, la solución con su etapa resaltada en el proceso y sus reglas como tarjetas, y un ejemplo con números.

## Componentes típicos
- **Lienzo fijo de 960 × 540 px** (16:9), escalado con `transform: scale()` al tamaño de la ventana, para que se vea igual en cualquier pantalla y proyector. Una `<section class="slide" data-title="…">` por lámina.
- Navegación: flechas ← →, PageUp/PageDown, espacio, Inicio/Fin; contador `n / total` y barra de progreso abajo; botón y tecla `F` para pantalla completa; `#n` en la URL para abrir una lámina directo. Pie: "Pantalla completa · ← → para avanzar".
- Diagramas de flujo con tarjetas y flechas; cadenas de etapas con una resaltada.
- Pasos numerados con insignia, tarjetas con ícono, callouts cortos.
- Gráficas SVG simples con leyenda; una sola serie destacada por lámina. Los tooltips sirven poco proyectando: las cifras que se comentan van escritas en la gráfica.
- Con imagen de Polydata: fuentes, monograma y motivo de `polydata-identidad` incrustados en el archivo, para que funcione sin internet en la sala. La portada va sin motivo (`data-nomotif`).

## Cuidado con
- **Una idea por lámina y nada de scroll.** Si no cabe en 960 × 540, se parte en dos.
- Poco texto: `h1` de una línea, frases cortas con la palabra clave en negritas. Lo que se dice en voz alta no va escrito.
- Los `<details>`, filtros y buscadores de la versión en página no van en láminas.
- Usa los nombres que ya usa el cliente (sell in, sell out, MPI, nombres de pestañas). Siglas completas la primera vez.
- Revisa el contraste en modo claro, que es el que suele verse en proyectores, y que ningún texto baje de 14 px a tamaño 960 × 540. En celular basta con que se pueda avanzar deslizando.

Ejemplo (Explicación de método en láminas): mejora de reconciliación MPP, Electrolit México, reunión del 27 de octubre de 2026, https://claude.ai/artifact/FMveZVLkUDJDLj176N4m5j (puede requerir acceso).

_Agregado por Mayra Teresa Choxóm, 2026-11-03._
