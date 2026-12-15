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

Cuando se avise de una versión nueva, en Claude Code:

```
/plugin marketplace update polydata-plugins
```

Luego reinicia Claude Code (o corre `/reload-plugins`) para que cargue la versión nueva. Para ver qué versión tienes, abre `/plugin` y busca el plugin en la lista.

## Estructura

```
.claude-plugin/marketplace.json   lista de plugins
plugins/<plugin>/                 cada plugin con su .claude-plugin/plugin.json y sus skills
```

El README de cada plugin explica cómo se usa.
