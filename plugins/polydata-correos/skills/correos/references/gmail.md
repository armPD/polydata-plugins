# Cómo se conecta Claude con Gmail

## La conexión

Claude no entra a Gmail por sí mismo. Se conecta a través de un **conector de Gmail** (un servidor MCP) que cada persona autoriza una vez con su cuenta de Google. Ese conector le da a Claude herramientas con nombre propio; las que usa este skill son:

| Herramienta | Para qué |
|---|---|
| `create_draft` | Crea el borrador en la cuenta autorizada (asunto, destinatarios, texto, HTML y adjuntos) |
| `get_draft` | Lee un borrador ya guardado (sirve para comprobar qué quedó) |
| `delete_draft` | Borra un borrador (solo si la persona lo confirma) |

Hay más (`send_message`, `reply`, `forward`, etiquetas, búsqueda), pero **este skill no las usa**: nunca envía.

Consecuencias:

- El borrador se crea **en el Gmail de quien tiene el conector autorizado**, no en uno compartido. Cada integrante del equipo autoriza su propia cuenta.
- El plugin **no incluye ni guarda credenciales**. Lo único que trae son instrucciones (el skill) y un programa que arma el HTML. La conexión con Gmail es del conector, que se autoriza desde Claude: en la app de escritorio, menú **+** del cuadro de mensaje → Conectores, o Configuración → Conectores. `/mcp` solo sirve en Claude Code dentro de una terminal; en la app de escritorio los diálogos de terminal no están disponibles.
- El remitente es la cuenta autorizada. `create_draft` no permite elegir "De:". Para mandar como `arm2@` hay que tener ese alias configurado en Gmail (Configuración → Cuentas → "Enviar como") y cambiarlo a mano al enviar.

## Cómo se pasa un adjunto

`create_draft` no recibe el archivo en bruto: recibe una referencia `sha256:<huella>:<ruta absoluta con />` y la herramienta la rellena. Por eso el programa copia los logos a `correos_salida/<tema>/adjuntos/` y calcula la huella. Las rutas deben estar en una carpeta a la que Claude tenga acceso (la carpeta de trabajo); una ruta corta de Windows (`C:/Users/ABCDEF~1/...`) no se acepta.

**Si la referencia no pasa** (algunos Claude Code de escritorio detienen cualquier valor con la forma `sha256:...` antes de llegar a Gmail y no se crea nada, visto en v0.3.0): `render` deja también `borrador-base64.json`, con los logos como base64 de una versión chica (2 px por px mostrado, 32 colores, de 2 a 4 KB; en `assets/marcas_chicas/`, se generan con `construir_marcas.py`). El logo grande (30-50 KB, 40-65 KB en base64) no cabe de forma confiable dentro de la llamada. Los PDF y Excel de `archivos` en base64 pueden pesar varios MB y no caben: en ese caso se adjuntan a mano en Gmail o se sube el archivo a Drive y se pone el enlace. Pendiente de probar en el Claude Code de escritorio donde falló la referencia.

Los logos van como **adjuntos incrustados** (`inline: true`) y el HTML los llama con `cid:att0`, `cid:att1`... donde el número es la posición del adjunto contando todos.

## Problemas encontrados (y cómo ya están resueltos en el programa)

1. **Gmail borra los colores de fondo que usan `background:`.** Se pierden los encabezados azul marino de las tablas, las etiquetas de color y los cuadritos de las secciones (el texto blanco queda sobre blanco). Solución: todo color de fondo va como atributo `bgcolor` **y** `background-color`, y las formas se arman con celdas de tabla.
2. **Al enviar, Gmail reordena los adjuntos por nombre de archivo.** Si el orden alfabético no coincide con el que usa el HTML, los logos se intercambian (salió el monograma gigante arriba y el logo chiquito abajo). Solución: los adjuntos se nombran `00-polydata.png`, `01-monograma-pd.png`... para que el orden alfabético sea el mismo que el del HTML. Los archivos reales (PDF, Excel) se agregan después, no incrustados.
3. **Editar un borrador (`update_draft`) le quita los adjuntos.** Para un cambio se crea un borrador nuevo y se borra el viejo (con permiso).
4. **Gmail no respeta `<style>` ni degradados ni esquinas redondeadas de forma confiable.** Por eso todo es tablas con estilos en línea; las esquinas redondeadas son un adorno que puede perderse en Outlook sin romper nada.
5. **Las fuentes de marca (Bahnschrift, Avenir) casi no existen** en los clientes de correo; el HTML trae `Segoe UI` y `Arial` de respaldo.

## Lo que todavía no está probado

- Cómo se ven en **Outlook** de escritorio y en el **modo oscuro** de Gmail y Outlook (los fondos oscuros del estilo B son el riesgo mayor).
- Envío real a clientes con el logo de módulo (se probó enviando a la propia cuenta).

## Al enviar, Gmail reordena los adjuntos y los logos llegan cambiados
Visto el 2026-12-15 al enviar a Outlook. Al enviar un borrador con varias imágenes incrustadas (`cid:`), Gmail reordena las partes del mensaje de forma distinta en cada envío (con los mismos archivos salieron 4 órdenes diferentes; los nombres `00-`, `01-`... ya no ayudan) y renumera los cid del HTML pero no los de las imágenes, así que cada logo cae en el lugar de otro. Con una sola imagen incrustada no hay nada que reordenar. Una copia por cada uso de un logo tampoco lo arregla (se probó). Por eso el generador deja una sola imagen incrustada por correo (logo de Polydata + línea + logo del módulo armados en un solo PNG, en `assets/marcas/`, generados con `scripts/construir_marcas.py`; en el estilo B, monograma + módulo); la marca del pie es una barrita de color. Por confirmar: que un correo con una sola imagen llegue bien a Outlook.

Prueba del 2026-12-15 (6 envíos de dos imágenes hechos por API): el orden de las partes cambió solo en 1 de 3 repeticiones, y ni nombres sin número, ni el módulo primero, ni JPG lo evitaron; las referencias seguían a su imagen. El cruce solo se vio al enviar desde la ventana de Gmail. Decisión: una sola imagen por correo (`MARCA_UNICA = True` en correos.py).

## Firma de Gmail

Los correos no llevan firma ni nombre incrustados en el HTML: los pone la firma de Gmail de cada persona. `create_draft` tiene la opción `includeSignature` (apagada por defecto) y el plugin la enciende siempre (`"firma_gmail": false` en los datos la apaga). Del pie solo queda la frase de cierre.

- **Comprobado el 2026-12-15:** `includeSignature` sí agrega la firma al borrador (aparece una sola vez al final, tras `-- `). Con una firma de solo texto no hay nada más que cuidar.
- **Imágenes en la firma:** el conector solo deja pasar imágenes adjuntas (`cid:`) y quita las demás. Un logo que se subió a la firma con el botón de imagen llegó al borrador sin dirección (`<img>` sin `src`) y en el correo enviado salió como el texto alternativo. El mismo logo insertado **desde Drive** quedó con su dirección de Google (`ci3.googleusercontent.com/mail-sig/...`) y llegó bien al enviar. Como no es un adjunto, no se cruza con el logo del encabezado (el correo sigue con una sola imagen adjunta).
- Si el archivo de Drive se borra o deja de compartirse, el logo podría romperse; conviene que viva en una carpeta compartida del equipo.
