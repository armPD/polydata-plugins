# Polydata Demo Builder

Plugin de Claude Code para que la unidad comercial arme **demos estáticas** con la imagen del design system de Polydata y las pantallas del PAIS (Replenisher, Supplier, Forecaster, Buyer, Producer, Recommender, Discounter, Router, Cowork y Home), en su propia computadora.

## Instalar (una vez)

Necesitas Claude Code. Si el repo es privado, antes pide acceso a Mayra (tu usuario de GitHub como colaborador) y asegúrate de tener GitHub configurado en tu computadora (`gh auth login` o llave SSH).

Dentro de Claude Code, en cualquier carpeta:

```
/plugin marketplace add armPD/polydata-plugins
/plugin install polydata-demo-builder@polydata-plugins
```

Reinicia Claude Code (o corre `/reload-plugins`) para que cargue el skill.

**Sin GitHub:** descomprime `polydata-demo-builder-0.1.0.zip` en una carpeta fija (por ejemplo `Documentos\plugins\polydata-demo-builder`) y, dentro de Claude Code, corre `/plugin marketplace add <esa carpeta>` y luego el mismo `/plugin install`. Con zip no recibes actualizaciones: Mayra te manda el zip nuevo.

## Actualizar

Cuando Mayra avise de una versión nueva:

```
/plugin marketplace update polydata-plugins
```

Después reinicia Claude Code. Tus demos viven en tu carpeta de trabajo, así que no se pierden al actualizar.

## Usar

1. Abre Claude Code en tu carpeta de trabajo (por ejemplo `Documentos\demos-comercial`).
2. Pide: "Haz una demo del Replenisher para <cliente> (o del Buyer, Forecaster, Cowork…)".
3. Se crea `demos/<cliente>/index.html`; se abre en el navegador.
4. Sigue pidiendo cambios **en la misma conversación**; recarga la página (F5) para verlos.
5. Otra demo = otra conversación y otra carpeta dentro de `demos/`.

## Cómo está armado

- `skills/demo-estatico/` es el skill. Parte de las pantallas de ejemplo de la Biblioteca Polydata (repo `polydata-design-system`), que ya traen los componentes del PAIS.
- Una carpeta `demos/_base` (compartida) tiene el CSS y JS; cada demo solo guarda su HTML. Por eso los cambios son chicos y gastan pocos tokens.

## Sin internet

Las demos se ven sin conexión: las tipografías, los íconos (Lucide) y las gráficas (Chart.js) viajan en `demos/_base/vendor`. Solo el mapa de rutas (`PD.mapaRutas`) necesita internet.

## Giros de los datos

Cinco giros listos: farmacia, abarrotes, ferretería, autopartes y moda; cualquier otro se arma como `otro`. Los archivos están en `skills/demo-estatico/assets/datos/`.

## Mantener (quien cuida el plugin)

Para traer lo último del design system:

```
python skills/demo-estatico/scripts/actualizar_desde_repo.py <ruta a polydata-design-system>
```

Regenera `assets/base`, las plantillas, el catálogo y los ejemplos. Después:

1. Sube la versión en `.claude-plugin/plugin.json`.
2. Commit y push al repo `armPD/polydata-plugins`.
3. Avisa a la unidad comercial para que corra `/plugin marketplace update` (ver "Actualizar").
4. Si compartes por zip, genera el zip nuevo con la versión en el nombre.
