# Explicación dinámica

**Úsalo cuando:** hay que enseñar un módulo o un tablero completo, de punta a punta, a alguien que lo va a usar (cliente o equipo nuevo): qué es, la intuición detrás, de dónde salen los datos y cómo se lee cada vista. Es un tutorial en láminas, con simuladores y diagramas que se pueden tocar.
**No lo uses cuando:** solo hay que explicar un algoritmo o un cálculo (**Explicación de método**), o se va a proyectar en una reunión para contarlo en orden, sin que el público toque nada (el tipo que corresponda, en formato láminas: `formatos/laminas.md`).

## Preguntas extra
- ¿Qué tiene que poder hacer la persona al terminar? Por ejemplo, "leer el tablero cada lunes y saber si le falta inventario".
- ¿Hay una analogía que ya funcione con el cliente (tanque de agua, termómetro, semáforo)?
- ¿Qué vistas o pestañas del tablero se explican, y hay capturas o un mock para tomar la forma?
- ¿Los datos de ejemplo son reales o ficticios? Si son ficticios, va un aviso fijo en toda la página.

## Esqueleto
El HTML es un **mazo de láminas**: una `<section class="lamina">` por pantalla, agrupadas en 3 a 5 capítulos. Cada lámina lleva `data-titulo` y `data-seccion` (el capítulo), y el índice se arma solo con eso.

1. **Portada** (`h1`): el nombre del módulo y una frase de qué aprenderá la persona. Índice de capítulos numerados, cada uno con una frase de qué trata.
2. **Capítulo 1 · ¿Qué es?**
   - Qué decide, con una tarjeta por "qué entrega / contra qué se compara / para qué decisión".
   - Qué lo alimenta: las entradas.
   - La cadena o el flujo completo como diagrama por capas, con bloques que se abren al hacer clic.
3. **Capítulo 2 · La intuición**
   - La analogía con pasos numerados.
   - Un **simulador** de la analogía: reproducir, avanzar un paso, reiniciar, velocidad, y deslizadores o escenarios para los parámetros clave.
   - Cómo se elige el parámetro principal, con una gráfica para comparar valores.
   - Cómo se calcula la salida, sobre un día o caso que se puede elegir.
4. **Capítulo 3 · El dato real**: de dónde llega el dato real (diagrama de la fuente: tabla, consulta, fecha de corte) y una comparación interactiva real contra sugerido.
5. **Capítulo 4 · El tablero**: un recorrido general de la vista, una lámina por pestaña (qué pregunta contesta en el `h2` y qué significa cada columna), y una lámina que compare pestañas que se confunden ("dos preguntas distintas sobre el mismo dato").
6. **Cierre**: rutina sugerida (lista que se puede palomear) y glosario.

## Componentes típicos
- **Navegación de láminas:** barra superior con capítulo actual y barra de progreso, contador `n / total`, botones "Índice", "← Anterior" y "Siguiente →". Flechas, PageUp/PageDown, Inicio/Fin y Esc del teclado (ignorándolas dentro de `input`, `select` y `summary`), deslizar en celular, y `#n` en la URL para ligar directo a una lámina. Un aviso "más abajo" cuando la lámina tiene scroll.
- Diagramas por capas con bloques clicables y un panel que explica el bloque elegido; colores por tipo de nodo, con leyenda.
- Simulador con controles de reproducción. Se pausa al salir de su lámina.
- Gráficas SVG con tooltip y botones para comparar valores.
- Tarjetas con cifras, pasos numerados, callouts "💡" (consejo) y "✓" (regla).
- Tablas plegables (desplegar todo, abrir por grupo), filtros y botón para descargar CSV.
- `<details class="tecnico">` con el "Detalle técnico" para quien lo quiera.
- Aviso fijo arriba si los datos son ficticios.

## Cuidado con
- **Una idea por lámina.** Si una lámina necesita mucho scroll, pártela en dos.
- Las cifras de los textos se calculan en el JS desde los mismos datos que usan el simulador y las tablas. Si cambias un parámetro, tienen que cambiar todos los textos.
- El simulador no debe seguir corriendo en otra lámina, y los gestos de deslizar no deben cambiar de lámina cuando la persona arrastra un deslizador, un SVG o una tabla.
- El `h2` de cada pestaña del tablero es la pregunta que contesta ("¿Cuántos días me dura lo que tengo?"), no su nombre.
- Usa los mismos nombres que el tablero real (pestañas, columnas, siglas), para que la persona los reconozca al abrirlo.
- Es más largo que los otros tipos (unas 15 a 20 láminas). Confirma el índice de capítulos con la persona antes de armar.

Ejemplo: tutorial ESO México, https://claude.ai/artifact/WxPsjZNL8Z8sPWu3EipW5S (puede requerir acceso).

_Agregado por Mayra Teresa Choxóm, 2026-10-30._
