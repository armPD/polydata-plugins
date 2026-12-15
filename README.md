# Plugins de Polydata

Un solo marketplace de Claude Code con los plugins de Polydata.

| Plugin | Para qué sirve |
|---|---|
| `polydata-correos` | Crea como borrador en Gmail los correos de Polydata con la imagen de la marca. Nunca envía. |
| `polydata-demo-builder` | Arma demos estáticas con la imagen del design system y las pantallas del PAIS. |

## Instalación

Una vez (cambia la dirección si el repo se llama distinto):

```
/plugin marketplace add armPD/polydata-plugins
```

Luego instala los que necesites:

```
/plugin install polydata-correos@polydata-plugins
/plugin install polydata-demo-builder@polydata-plugins
```

El repo es privado: hace falta tener acceso a la organización en GitHub.

## Estructura

```
.claude-plugin/marketplace.json   lista de plugins
plugins/<plugin>/                 cada plugin con su .claude-plugin/plugin.json y sus skills
```

El README de cada plugin explica cómo se usa.
