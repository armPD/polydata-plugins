# Polydata Correos

Plugin de Claude para crear, **como borrador en Gmail**, los correos de Polydata con la imagen de la marca. Nunca envía: la persona revisa y envía.

Cubre las cinco categorías que se mandan hoy: **alcance**, **reentrenamiento ARM**, **propuestas**, **cobranza** y **modificaciones ARM** (activación, ajuste, suspensión, reactivación, terminación).

## Qué necesitas

1. **Claude** (Claude Code o la app) con este plugin instalado.
2. El **conector de Gmail** autorizado con tu cuenta (una sola vez). El borrador se crea en tu Gmail.
3. **Python 3** (solo la biblioteca estándar).

## Instalar

En Claude Code:

```
/plugin marketplace add armPD/polydata-plugins
/plugin install polydata-correos@polydata-plugins
```

Reinicia Claude Code (o `/reload-plugins`). Para actualizar, mira "Actualizar" en el README de la raíz del repo (dos comandos `claude plugin ...` en la terminal).

**Primera vez (conector de Gmail):** si Gmail no está conectado, la primera vez que pidas un correo Claude te lo dirá y te guiará: menú **+** del cuadro de mensaje → Conectores → Gmail → Conectar, inicia sesión con tu cuenta de Polydata y acepta los permisos. También puedes hacerlo antes en Configuración → Conectores. Sin eso Claude arma el correo pero no puede dejarlo en Borradores.

## Usar

Dile a Claude, con tus palabras, qué correo necesitas:

- "Haz el correo de alcance de la reunión de ayer con Cliente X" y pega tus notas o el texto ya escrito.
- "Correo de reentrenamiento del Replenisher de Cliente X: datos hasta el 30 de noviembre…"
- "Suspende el ARM de Cliente X: avísales con el formato de siempre."

Claude te pide lo que falte, arma el correo, lo deja en **Borradores** de tu Gmail y te da la liga. Tú agregas destinatarios (si faltan) y adjuntos, revisas y envías.

## Tu firma de Gmail

Los correos no traen firma propia: Claude agrega **la firma que tengas en Gmail** (Configuración → General → Firma). Para que se vea completa:

- Una firma de **solo texto** funciona siempre.
- Si quieres **logo en la firma**, insértalo con el botón de imagen eligiendo el archivo **desde Drive** (no subiéndolo desde tu computadora): así Gmail le deja su dirección y el logo llega al enviar. Un logo subido directamente puede salir roto.
- Revisa que el archivo de Drive esté en una carpeta compartida del equipo para que no se pierda.
- Las cuentas de ARM llevan su propia firma, en la cuenta de ARM.

## Dos ayudas para ir más rápido

- **Alcance desde la minuta.** Si la reunión ya tiene minuta en la bóveda, dile "arma el alcance de la minuta de <cliente> del <día>". Claude la lee, te muestra el resumen para que lo apruebes (quita lo interno: quién dijo qué, opiniones) y recién entonces crea el borrador.
- **Destinatarios por cliente.** Crea en tu carpeta de trabajo un archivo `correos_contactos.json` (hay un modelo en `skills/correos/ejemplos/contactos.ejemplo.json`) con los correos de cada cliente. Ese archivo es **tuyo y no se comparte con el plugin**. Después basta decir el nombre del cliente.

## Cómo está armado

```
polydata-correos/
├─ .claude-plugin/            plugin.json
└─ skills/correos/
   ├─ SKILL.md                lo que Claude lee: flujo y reglas
   ├─ scripts/correos.py      arma el HTML de correo y borrador.json
   ├─ scripts/evaluacion.py   página para que el equipo compare estilos
   ├─ assets/                 logos de Polydata y de los módulos
   ├─ config/estilo.json      estilo bloqueado (null = todos disponibles)
   ├─ ejemplos/               datos de ejemplo de cada categoría
   └─ references/             categorías y campos; alcance desde minuta; conexión con Gmail y límites
```

Un correo = categoría × estilo. Hay 6 estilos (A Sobrio, B Banda azul marino, C Portada de módulo, D Cifras primero, E Editorial, F Banda con cifras) mientras el equipo escoge.

## Cuando el equipo escoja un estilo

```
python skills/correos/scripts/correos.py bloquear C
```

Con eso el plugin solo genera ese estilo. Sube la versión en `.claude-plugin/plugin.json` y avisa al equipo que actualice. Para volver a evaluar: `bloquear ninguno`.

Para generar la página de evaluación: `python skills/correos/scripts/correos.py evaluacion --salida evaluacion.html`.

## Pendiente

- Probar en Outlook y en modo oscuro de Gmail y Outlook.
- Plantilla oficial de **Activación** (hoy usa la de "Facturación ARM con ajuste").
- Confirmar el texto de **Suspensión** (la plantilla original decía "fecha de terminación").
- Enviar como alias `arm2@` (hoy el remitente es la cuenta de quien crea el borrador).
