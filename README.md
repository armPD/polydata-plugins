# Plugins de Polydata

Un solo marketplace de Claude Code con los plugins de Polydata.

| Plugin | Para qué sirve |
|---|---|
| `polydata-correos` | Crea como borrador en Gmail los correos de Polydata con la imagen de la marca. Nunca envía. |
| `polydata-demo-builder` | Arma demos estáticas con la imagen del design system y las pantallas del PAIS. |

## Instalación

Una vez, en Claude Code:

```
/plugin marketplace add armPD/polydata-plugins
```

Luego instala los que necesites:

```
/plugin install polydata-correos@polydata-plugins
/plugin install polydata-demo-builder@polydata-plugins
```

El repo es privado: hace falta tener acceso a la organización en GitHub.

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
