---
name: correos
description: Crea como BORRADOR en Gmail los correos de Polydata con su imagen (logo, colores, tablas, etiquetas) a partir de lo que la persona le cuenta a Claude. Cubre las 5 categorías que se mandan hoy: alcance (resumen de reunión), reentrenamiento ARM, propuestas, cobranza (facturas) y activación ARM (activación, ajuste, suspensión, reactivación, terminación). Úsalo cuando pidan "haz el correo de alcance", "arma el correo de reentrenamiento", "prepara el correo de la propuesta", "correo de factura", "avísale al cliente que se suspende el ARM", "pasa este texto a correo con el formato de Polydata", o cualquier correo con la imagen de Polydata. Nunca envía: solo deja el borrador en Gmail.
---

# Correos de Polydata

Convierte lo que la persona cuenta (o pega) en un correo con la imagen de Polydata y lo deja como **borrador en su Gmail**. La persona lo revisa, agrega destinatarios y adjuntos si faltan, y lo envía ella.

**Regla de oro: este skill nunca envía correos.** Solo usa `create_draft` (y, si la persona lo pide, `get_draft` o `delete_draft`). No llames a `send_message`, `reply` ni `forward`.

**Sin clientes reales en ejemplos.** Cuando muestres un ejemplo, una prueba, una vista previa o una explicación, usa siempre datos ficticios («Cliente Ejemplo», `ejemplos/`). No escribas nombres de clientes reales ni sus siglas, aunque los tengas en tu contexto o en la bóveda de la persona. Los nombres reales solo aparecen en el correo de verdad, con los datos que la persona te dio para ese correo.

## Cómo hablar con la persona

**Poco texto.** La persona quiere su borrador, no una conversación larga.
- Una pregunta a la vez, corta, y con opciones cuando se pueda (menú) en lugar de pedir que lo escriba.
- No expliques el proceso ni repitas lo que la persona ya dijo. No narres cada paso ni cada comando.
- Si algo está claro, hazlo sin preguntar. Pregunta solo lo que falta y no puedes inventar (destinatarios, fechas, montos).
- **Ejemplo de cierre (así de corto):** «Listo, el borrador está en tu Gmail: [abrir borrador](liga). Es un alcance, estilo A. Faltan los destinatarios del cliente.» Sin viñetas ni explicar lo que ya dijo la persona; los avisos (cuenta de ARM, huecos) van en una línea cada uno.
- **Usa solo lo que la persona te cuenta o pega.** No consultes por tu cuenta su calendario, reuniones, Drive ni notas para «adivinar» de qué fue la reunión. Solo busca una minuta si la persona lo pide o elige esa opción.
- Al terminar: máximo 3 o 4 líneas. Liga al borrador, qué categoría y estilo, qué falta. Los avisos importantes (cuenta de ARM, firma de Gmail, archivos por adjuntar) van en una línea cada uno, sin párrafos.

## Cómo está armado

- Un correo = **categoría** (qué dice) × **estilo** (cómo se ve).
- `scripts/correos.py` arma el HTML de correo y un archivo `borrador.json` con todo lo que necesita `create_draft`. **No escribas el HTML a mano**: usa el script, porque ya resuelve cosas que Gmail rompe (ver `references/gmail.md`).
- La ruta del script es `<carpeta base de este skill>/scripts/correos.py` (Claude la muestra al cargar el skill). Corre con `python` (solo biblioteca estándar).
- El estilo lo fija `config/estilo.json`. Si hay un estilo bloqueado, es el único disponible y no se pregunta.

## Flujo

0. **Primera vez: conecta Gmail antes de pedir datos.** Confirma que tienes la herramienta `create_draft` (si está diferida, cárgala con la búsqueda de herramientas). Si existe, sigue al paso 1. Si no existe, o el conector aparece sin conectar, es la primera vez de esa persona (o se le venció la conexión): **detente y guíala a conectarlo** antes de juntar los datos del correo.
   - Si tienes las herramientas del registro de conectores (`search_mcp_registry` / `suggest_connectors`), búscalo ("gmail") y muestra la tarjeta para conectarlo.
   - Dile los pasos en tres líneas: (1) en la app de escritorio, menú **+** del cuadro de mensaje → **Conectores** → **Gmail** → Conectar (o Configuración → Conectores); (2) iniciar sesión con **su cuenta de Polydata** y aceptar los permisos; (3) volver aquí y escribir "listo". En la app de escritorio los diálogos de terminal como `/mcp` no están disponibles; `/mcp` solo sirve en Claude Code dentro de una terminal.
   - Espera a que diga "listo" y vuelve a comprobar que exista `create_draft` antes de seguir. Si sigue sin aparecer, pídele reiniciar la sesión.
   - Sin Gmail puedes armar el correo y mostrar `vista.html`, pero di claramente que no quedó borrador.
   - Recuérdale una vez que los borradores se crean en la cuenta con la que conectó Gmail, y que los de reentrenamiento se deben enviar desde la cuenta de ARM (cambiar el "De:").
1. **Identifica la categoría.** Si la persona **nombró el tipo** (alcance, propuesta, reentrenamiento, cobranza, activación…), úsalo sin preguntar. «Un correo a un cliente», «sobre la reunión de ayer» o «una reunión» **no bastan**: muestra el menú. Si no (por ejemplo, solo escribió `/correos` o "haz un correo"), **muéstrale un menú para elegir el tipo de correo**: usa la herramienta de preguntas con opciones (`AskUserQuestion`; si está diferida, cárgala con la búsqueda de herramientas) en lugar de pedirle que lo escriba. Caben 4 opciones por pregunta, así que son dos pasos:
   - Pregunta 1, «¿Qué tipo de correo?». Los 5 tipos, con estos nombres: **Alcance**, **Reentrenamiento ARM**, **Propuestas**, **Cobranza** y **Activación ARM**. Como el menú admite 4 opciones, junta los dos últimos: **Alcance** (resumen de una reunión con el cliente), **Reentrenamiento ARM** (reentrenamiento y monitoreo de un módulo), **Propuestas** (propuesta comercial) y **Cobranza o Activación ARM** (facturas del mes; o activación, ajuste y suspensión del servicio).
   - Si eligió Cobranza o Activación ARM, pregunta 2, «¿Cuál?»: **Cobranza** (facturas del mes) o **Activación ARM** (activación, ajuste, suspensión, reactivación o terminación).
   - Si eligió Activación ARM, pregunta 3, «¿Qué evento?»: **Activación**, **Ajuste**, **Suspensión** (y «Otro» para reactivación o terminación; dilo en la descripción de la opción).
   - Si la herramienta de preguntas no existe en ese cliente, escribe la lista numerada de las 5 categorías y espera la respuesta. No sigas hasta que la persona elija.
   - **Después de la categoría, pregunta cómo lo quiere** (siempre con el menú, también en el segundo correo de la sesión; omítelo si la persona ya pegó el contenido o ya dijo "plantilla" o "arma tú el texto"): **Que lo arme Claude** (la persona cuenta o pega lo que sabe y Claude redacta el correo con esos datos) o **Solo la plantilla** (el borrador sale con los huecos `[texto]` para llenarlos ella en Gmail). Con "solo la plantilla" no pidas datos: usa `ejemplo` tal cual, deja los huecos y crea el borrador. Con "que lo arme Claude", pide solo lo que falta y no inventes datos.
2. **Estilo.** Corre `python correos.py estilos`. Si hay uno bloqueado, úsalo. Si no hay (etapa de evaluación), usa el que la persona pida o el A (Sobrio) y dilo en una línea.
3. **Datos.** Corre `python correos.py ejemplo <categoria> [--evento X]` para ver los campos, y llénalos con lo que la persona te dio. Guarda el JSON en `correos_salida/datos-<tema>.json` (en la carpeta de trabajo).
   - Si la persona pega un correo ya escrito, **conserva sus palabras**: reparte el texto en los campos sin reescribirlo ni resumirlo.
   - **No inventes datos** (montos, fechas, cifras, nombres). Una fecha o un plazo que la persona no dijo **no lo deduzcas** (ni «antes del…» ni «en una semana»): déjalo como `[fecha]` o pregúntalo. Si falta algo, pregunta; si la persona quiere una plantilla, deja el hueco como `[texto]`.
   - **"Módulo" y "modelo":** cuando te refieras a un producto de Polydata, escribe "módulo", nunca "modelo" (por ejemplo, "el módulo Replenisher"). "Modelo" sí es correcto cuando se habla del modelo matemático o de pronóstico (por ejemplo, "ajustes al modelo", "el modelo se reentrenó"). En un texto que la persona pega, **conserva sus palabras**: cambia "modelo" por "módulo" solo si nombra al producto de Polydata. Si no estás seguro de cuál es, deja su palabra y pregúntale en una línea. Si cambiaste algo, díselo.
   - **Siglas de cliente y módulos propios:** `modulo` acepta un módulo de Polydata o una sigla que use el cliente. El programa traduce la sigla con el archivo `correos_modulos.json` de la persona, que va en su carpeta de trabajo y **nunca dentro del plugin** (ver `ejemplos/modulos.ejemplo.json`). **No adivines a qué módulo corresponde una sigla por su nombre.** Si el nombre o la sigla no es uno de los 9 módulos del PAIS (buyer, discounter, forecaster, pricer, producer, recommender, replenisher, router, supplier) y no está en su `correos_modulos.json`, **pregunta** con un menú (`AskUserQuestion`): «¿A qué módulo corresponde?», con los módulos que más se parezcan en el tema y siempre **«Es un módulo propio (sin logo)»**. Si elige uno de los 9, usa ese en `modulo`. Si elige propio, **no inventes un logo**: pon `"modulo_personalizado": "<nombre>"` en los datos (sin `modulo`) y el correo lleva el logo de Polydata y ese nombre **como texto**. Después ofrécele guardarlo en su `correos_modulos.json` como `"SIGLA": "personalizado:nombre"` para no volver a preguntar. Si el resumen de `render` trae `aviso_modulo` por otra causa, dile qué sigla no se reconoció y pregunta lo mismo; mientras tanto el correo sale sin logo de módulo.
   - **El logo del módulo va arriba** (cabecera o portada), no al final del título. Escribe un título que se lea completo sin el logo, por ejemplo «Reunión de validación del módulo Polydata», y no repitas el nombre del módulo ni la sigla del cliente al final del título.
   - **No agregues frases que la persona no dio** (agradecimientos, «gracias por la reunión», elogios). Saludo y cierre salen de la plantilla. Una celda sin dato (por ejemplo, el «Fecha» de un paso) va como `[fecha]` o `[texto]`, nunca vacía.
   - **El nombre del módulo no va en el título ni en el asunto del correo** cuando sale junto al logo o como texto en el encabezado: dilo una sola vez.
   - **No repitas el mismo texto en dos lugares.** El título dice de qué trata el correo; la fecha de la reunión va solo en `meta`, no también en el título ni en el asunto del encabezado.
   - El nombre del módulo va como logo cuando se pasa `modulo` (replenisher, supplier, router, forecaster, buyer, producer, pricer, recommender, discounter); en cualquier otro lugar se escribe con mayúscula inicial.
   - **Firma:** el correo **no lleva firma ni nombre incrustados** en el HTML. Los pone la firma de Gmail de cada persona: `render` agrega `includeSignature: true` a `borrador.json` y deja en el pie solo la frase de cierre (quita `[Nombre] · Polydata` y el nombre en negritas que antecede al cierre). No escribas nombres ni firmas en `firma`: solo la frase de cierre. Ese campo se pasa a `create_draft`. Si la persona no tiene firma en Gmail, díselo al final (el correo queda sin nombre) y sugiérele configurarla en Gmail → Configuración → General → Firma. Si su firma trae imágenes, el correo tendría más de una y Gmail podría cruzarlas al enviar (ver `references/gmail.md`): lo más seguro es una firma de solo texto. Con `"firma_gmail": false` en los datos el pie queda como se escribió (sin `includeSignature`); úsalo solo si la persona lo pide.
   - **Destinatarios:** si la persona tiene un archivo `correos_contactos.json` en su carpeta de trabajo (ver `ejemplos/contactos.ejemplo.json`), pon el nombre del cliente en `contacto` y el programa llena `para` y `cc`. Ese archivo es de cada persona y **nunca se guarda dentro del plugin**. Lo que la persona escriba en `para` o `cc` manda sobre el archivo. Si no hay archivo, pregunta los destinatarios o déjalos vacíos.
   - **Alcance:** si hay una minuta de la reunión, arma el correo desde ella siguiendo `references/alcance-desde-minuta.md` (muestra el resumen y pide visto bueno antes de crear el borrador; la minuta es interna).
   - **Cifras del alcance (siempre pregunta, salvo que la persona ya las haya dado o haya dicho que no hay):** con el menú (`AskUserQuestion`), «¿Hay cifras que destacar en el correo? (por ejemplo, WAPE, decisiones tomadas, plazo a la siguiente reunión)»: **No hay cifras**, **Las escribo yo** (la persona te las dice) o **Sácalas de la minuta** (solo si hay minuta; sigue `references/alcance-desde-minuta.md`). Pon hasta tres en `cifras` (`valor` y `etiqueta`). **Nunca inventes una cifra:** solo las que la persona dijo o las que la minuta trae escritas. Se ven como tarjetas grandes en los estilos D y F; en los demás salen como tarjetas sencillas. Si eligió «No hay cifras», no pongas el campo `cifras`.
   - Archivos que deban ir adjuntos (PDF de la presentación o de la propuesta, Excel): ponlos en `archivos` con su ruta completa. Pide la ruta si no la tienes.
4. **Genera:** `python correos.py render correos_salida/datos-<tema>.json --salida correos_salida/<tema>`. Imprime un resumen con los `huecos_sin_llenar`.
5. **Crea el borrador:** lee `correos_salida/<tema>/borrador.json` y llama `create_draft` con **exactamente** sus campos: `to`, `cc`, `subject`, `body` (texto plano), `htmlBody`, `attachments` y, si lo trae, `includeSignature` (los trae listos, con la referencia `sha256:...:ruta`). No cambies los nombres de los adjuntos ni su orden.
   - **Si `create_draft` rechaza o bloquea la referencia `sha256:...`** (pasa en algunos Claude Code de escritorio: no se crea nada), usa en su lugar `correos_salida/<tema>/borrador-base64.json` (la ruta viene en `borrador_base64` del resumen de `render`). Trae el mismo borrador con los logos ya en base64 (versión chica, 3-4 KB). Copia el `content` **completo y sin cambiar un solo carácter**: un carácter mal deja el logo roto. Los archivos reales (PDF, Excel) no caben en base64 dentro de la llamada: si también fallan por referencia, dile a la persona que los adjunte a mano en Gmail, o que los suba a Drive y pon el enlace en el correo.
   - Destinatarios: solo los que la persona dio. Si no dio ninguno, dirígelo a su propia dirección y dilo.
6. **Responde corto (máximo 4 líneas, sin lista de viñetas):** liga al borrador, qué categoría y estilo usaste, qué huecos quedan, qué falta (destinatarios, PDF adjunto). Una frase por idea y solo lo que la persona debe hacer.
   - **Si el resumen de `render` trae `aviso_remitente`** (solo los de reentrenamiento salen de la cuenta de ARM), díselo a la persona al final de tu respuesta, en una línea y en negritas: **cambia el "De:" a la cuenta de ARM antes de enviar**. No lo escribas dentro del correo.
7. **Cambios:** pide el cambio, vuelve a correr `render` y crea un **borrador nuevo** (editar un borrador le quita los logos). El borrador anterior se borra solo si la persona lo confirma.

## Lo que hay que decirle a la persona

- El borrador está en Gmail; **ella lo envía**.
- Si lo abre y lo envía a sí misma como prueba, los logos deben verse bien.
- El remitente es su cuenta. Los correos de **reentrenamiento** (solo esos; cobranza y activación salen de la cuenta de la persona) deben salir de la cuenta de ARM, que es una cuenta aparte: la persona necesita acceso de delegado a esa cuenta para enviar como ARM, y debe cambiar el "De:" a mano antes de enviar. Avísale siempre en esos correos.

## Referencias

- `references/categorias.md`: campos de cada categoría y evento, y de dónde salió cada formato.
- `references/alcance-desde-minuta.md`: cómo pasar una minuta de la bóveda a un alcance para el cliente y qué no debe llegar.
- `references/gmail.md`: cómo se conecta Claude con Gmail, qué puede y qué no, y los problemas que ya se encontraron (colores que Gmail borra, adjuntos que se reordenan al enviar).
- `ejemplos/`: datos de ejemplo de cada categoría (ficticios).

## Mantenimiento (solo quien administra el plugin)

- `python correos.py evaluacion --salida <archivo.html>` genera la página para que el equipo compare estilos.
- `python correos.py bloquear C` fija el estilo oficial (A a E); `bloquear ninguno` lo libera. Tras bloquearlo, sube la versión en `.claude-plugin/plugin.json` para que se actualice al equipo.
