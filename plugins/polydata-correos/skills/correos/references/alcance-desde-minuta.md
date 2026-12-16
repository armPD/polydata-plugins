# Alcance a partir de una minuta

Para armar el correo de **alcance** sin escribirlo desde cero: la minuta de la reunión ya existe (en `proyectos/<CLIENTE>/<SUBPROYECTO>/reuniones/` o en `docs/`). Claude la **lee** (nunca la modifica) y propone el alcance; la persona lo revisa antes de crear el borrador.

## Cómo está hecha una minuta de la bóveda

```
# <Título de la reunión> · AAAA-MM-DD
_Fuente: ... Objetivo: ..._
**Participantes:** cliente / Polydata
## Puntos tratados
### <tema 1>
- **Persona:** lo que dijo o preguntó ...
### <tema 2>
...
## Acuerdos
- ...
## Pendientes / Próximos pasos   (a veces)
```

## Cómo se pasa a los campos del alcance

| En la minuta | Campo del alcance | Cómo |
|---|---|---|
| Título y fecha | `titulo`, `meta` | "Reunión de validación del módulo Polydata <Módulo>" o el nombre real de la reunión; `meta` = "Reunión del <día> · Presentación adjunta" |
| Objetivo / primer párrafo | `en_breve` | Dos líneas con lo principal y lo que se necesita del cliente |
| Cada `###` de Puntos tratados | `secciones` → "Lo que vimos", un `item` por tema con `etiqueta` | **Resumir el contenido, no copiar la conversación** |
| `## Acuerdos` | `secciones` → "Lo que acordamos" | Un `item` por acuerdo, tal cual |
| Números que la minuta trae escritos (un porcentaje de error como el WAPE, un plazo, una cantidad de acuerdos o de módulos) | `cifras` (hasta 3: `valor`, `etiqueta`) | **Solo si la persona eligió «Sácalas de la minuta».** Propón las 3 más importantes en el resumen y espera su visto bueno. Un valor sale tal cual lo dice la minuta; «decisiones tomadas» solo si cuentas los puntos de `## Acuerdos`. Sin números en la minuta, no pongas `cifras` y dilo en una línea |
| Fechas y responsables de acuerdos o pendientes | `siguientes` (`que`, `quien`, `cuando`) | Solo lo que la minuta dice; sin fecha inventada |

## Qué NO pasa al correo (es para el cliente)

La minuta es interna y trae cosas que no deben llegar al cliente. Antes de crear el borrador, quita o reformula:

- Quién dijo qué: **"Javier preguntó…", "Germán comentó…"** pasan a una frase neutra ("se comentó que…") o se omiten. Los nombres solo van si son parte de un acuerdo ("nos reuniremos con Gildardo Valencia").
- Opiniones, bromas, valoraciones ("como cuchillo en mantequilla") y cualquier comentario sobre una persona.
- Información de otros clientes, costos internos, hipótesis o dudas internas, marcas como `_(pendiente)_`.
- Notas técnicas internas, nombres de repos o rutas.

## Flujo

1. Pide la minuta (ruta, o el cliente y la fecha para buscarla) y léela.
2. **Muestra primero el resumen** del alcance que armaste (en breve, vimos, acordamos, siguientes) y pregunta si está bien. Aquí se corrige lo que no debe ir.
3. Con la aprobación, arma el JSON, corre `render` y crea el borrador.
4. Recuerda adjuntar la presentación de la reunión (`archivos`) y revisar destinatarios.

Si la minuta no dice algo (una fecha, un responsable), **deja el hueco `[texto]` o pregunta**; no lo completes por tu cuenta.
