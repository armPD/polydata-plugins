# Plugins de Polydata

Un solo marketplace de Claude (app de escritorio y Claude Code) con los plugins de Polydata.

| Plugin | Para qué sirve |
|---|---|
| `polydata-correos` | Crea como borrador en Gmail los correos de Polydata con la imagen de la marca. Nunca envía. |
| `polydata-demo-builder` | Arma demos interactivas con la imagen del design system y las pantallas del PAIS. |
| `polydata-exploracion-html` | Arma HTML de exploración (página para leer o láminas en HTML para proyectar) con el formato de la UT1. |

## Instalación

El repo es privado: hace falta haber aceptado la invitación a la organización en GitHub y tener la sesión de GitHub iniciada en tu computadora.

**En la app de escritorio de Claude** (lo más común):

1. Ajustes → **Plugins** → **Añadir** → **Añadir marketplace**.
2. Escribe `armPD/polydata-plugins` y pulsa **Sincronizar**.
3. En la lista aparecen los plugins del repo. En el que necesites (por ejemplo, **Polydata correos**) pulsa **Añadir a este ordenador**.
4. Reinicia Claude.

Si escribes `/plugin marketplace add armPD/polydata-plugins` en la app, te abre esa misma ventana de "Añadir marketplace".

**En Claude Code (terminal):** una vez,

```
/plugin marketplace add armPD/polydata-plugins
```

y luego los plugins que necesites:

```
/plugin install polydata-correos@polydata-plugins
/plugin install polydata-demo-builder@polydata-plugins
/plugin install polydata-exploracion-html@polydata-plugins
```

## Actualizar

Cuando se avise de una versión nueva, en una terminal normal (PowerShell o Terminal; **no** dentro de Claude), corre estos dos comandos, uno por uno:

```
claude plugin marketplace update polydata-plugins
claude plugin update polydata-correos@polydata-plugins
```

(Cambia `polydata-correos` por el plugin que quieras actualizar.) Luego reinicia Claude. Los comandos que empiezan con `/plugin` solo funcionan escritos dentro de una sesión de Claude Code, no en PowerShell.

Para ver qué versión tienes: en Ajustes → Plugins, o con `claude plugin list`. Si la pantalla dice "En la última versión" pero sigue una versión vieja, es la copia guardada del marketplace: corre primero el comando `marketplace update`.

## Estructura

```
.claude-plugin/marketplace.json   lista de plugins
plugins/<plugin>/                 cada plugin con su .claude-plugin/plugin.json y sus skills
```

El README de cada plugin explica cómo se usa.
