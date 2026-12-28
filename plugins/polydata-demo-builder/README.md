# Polydata Demo Builder

Plugin de Claude Code para que la unidad comercial arme **demos interactivas** con la imagen del design system de Polydata y las pantallas del PAIS (Replenisher, Supplier, Forecaster, Buyer, Producer, Recommender, Discounter, Router, Cowork y Home), en su propia computadora.

## Instalar (una vez)

Necesitas Claude Code. Si el repo es privado, antes pide acceso a Mayra (tu usuario de GitHub como colaborador) y asegúrate de tener GitHub configurado en tu computadora (`gh auth login` o llave SSH).

Dentro de Claude Code, en cualquier carpeta:

```
/plugin marketplace add armPD/polydata-plugins
/plugin install polydata-demo-builder@polydata-plugins --scope user
```

`--scope user` lo instala para todas tus carpetas. Sin eso puede quedar solo en la carpeta donde lo instalaste y no aparecer en las demás.

Reinicia Claude Code (o corre `/reload-plugins`) para que cargue el skill.

## Si no lo reconoce

1. En Claude Code escribe `/plugin list` y revisa que `polydata-demo-builder` esté **enabled**. Si falta, instálalo con `--scope user` (arriba).
2. Corre `/reload-plugins` o cierra y abre Claude Code.
3. Si ya está instalado y aun así no lo usa, dile: «usa el skill demo-interactiva del plugin polydata-demo-builder».
4. En una carpeta nueva, la primera demo deja un `CLAUDE.md` que se lo recuerda siempre. Cuando use el plugin, la respuesta empieza con «Usando el plugin Polydata Demo Builder».

## Actualizar

Cuando Mayra avise de una versión nueva, en una terminal normal (no dentro de Claude):

```
claude plugin marketplace update polydata-plugins
claude plugin update polydata-demo-builder@polydata-plugins
```

Después reinicia Claude. Tus demos viven en tu carpeta de trabajo, así que no se pierden al actualizar.

## Usar

1. Abre Claude Code en tu carpeta de trabajo (por ejemplo `Documentos\demos-comercial`).
2. Pide: "Haz una demo del Replenisher para <cliente> (o del Buyer, Forecaster, Cowork…)".
3. Se crea `demos/<cliente>/index.html`; se abre en el navegador.
4. Sigue pidiendo cambios **en la misma conversación**; recarga la página (F5) para verlos.
5. Otra demo = otra conversación y otra carpeta dentro de `demos/`.
6. La primera vez se crea un `CLAUDE.md` en tu carpeta con las reglas fijas (datos ficticios, sin git, copia antes de cambiar, etc.): no tienes que volver a explicarlas.
7. Prueba la demo haciendo clic en todo; si algo solo dice «aquí se haría», pídele que lo haga funcionar. Filtros, agrupar, nivel de servicio, aprobar y descargar/imprimir ya funcionan solos en las plantillas.

## Cómo está armado

- `skills/demo-interactiva/` es el skill. Parte de las pantallas de ejemplo de la Biblioteca Polydata (repo `polydata-design-system`), que ya traen los componentes del PAIS.
- Una carpeta `demos/_base` (compartida) tiene el CSS y JS; cada demo solo guarda su HTML. Por eso los cambios son chicos y gastan pocos tokens.

## Sin internet

Las demos se ven sin conexión: las tipografías, los íconos (Lucide) y las gráficas (Chart.js) viajan en `demos/_base/vendor`. Solo el mapa de rutas (`PD.mapaRutas`) necesita internet.

## Giros de los datos

Cinco giros listos: farmacia, abarrotes, ferretería, autopartes y moda; cualquier otro se arma como `otro`. Los archivos están en `skills/demo-interactiva/assets/datos/`.

## Mantener (quien cuida el plugin)

Para traer lo último del design system:

```
python skills/demo-interactiva/scripts/actualizar_desde_repo.py <ruta a polydata-design-system>
```

Regenera `assets/base`, las plantillas, el catálogo y los ejemplos. Después:

1. Sube la versión en `.claude-plugin/plugin.json`.
2. Commit y push al repo `armPD/polydata-plugins`.
3. Avisa a la unidad comercial para que corra los comandos de "Actualizar".
