# Categorías y campos

Los formatos salen de los correos que el equipo manda hoy (ver `proyectos/_interno/correos/` en la bóveda). Cada categoría tiene un archivo de ejemplo en `ejemplos/`. Los campos comunes a todas: `asunto`, `para`, `cc`, `cliente`, `firma` (solo la frase de cierre; el nombre y la firma los pone la firma de Gmail de cada persona), `archivos` (rutas de archivos reales a adjuntar).

## alcance
Resumen de una reunión ya tenida. Lo escribe el owner de la reunión; lo manda él u otra persona; siempre va al cliente.

| Campo | Qué es |
|---|---|
| `titulo`, `modulo`, `meta` | Título, módulo (logo) y línea "Reunión del … · Presentación adjunta" |
| `saludo` | Líneas de saludo; **van debajo del título** |
| `en_breve` | Dos líneas con lo principal y lo que se necesita del cliente |
| `cifras` | Opcional, hasta 3 `{valor, etiqueta}`; se destacan como tarjetas grandes |
| `secciones` | Lista de `{titulo, items}`; cada item es texto o `{etiqueta, texto}` |
| `siguientes` | Lista de `{que, quien, cuando}` (se omiten las columnas que no se usen) |
| `adjuntos` | Etiquetas de lo adjunto: `{tag: "PDF", texto: "Presentación…"}` (solo informativo; el archivo real va en `archivos`) |

**Título y logo del módulo:** el logo del módulo va arriba (cabecera o portada), no al final del título. El título debe leerse completo sin el logo («Reunión de validación del módulo Polydata»), sin repetir al final el nombre del módulo ni la sigla del cliente. `modulo` acepta un módulo de Polydata o una sigla del cliente definida en el `correos_modulos.json` de cada persona; una sigla desconocida se deja sin logo y se pregunta, no se adivina.

Si la persona pega un alcance ya escrito: conservar sus palabras, repartir en `secciones` según sus viñetas y pasar los siguientes pasos a `siguientes`.

## reentrenamiento
Aviso de que el módulo se reentrenó. Sale del alias ARM, uno por módulo, cuando se reentrena (no hay fecha fija).

Campos: `modulo`, `estado`, `datos_hasta`, `reentrenado_el`, `anterior`, `cambios` (lista `{que, detalle}`: vistas, reuniones de seguimiento, ajustes al modelo), `disclaimer` (opcional, por evaluar). El resumen cubre **desde el último reentrenamiento**. La información de `cambios` la dan quienes hacen el reentrenamiento.

## propuesta
Propuesta comercial. La redacta y envía quien lleva al cliente; va a un prospecto con copia a dirección.

Campos: `titulo` (por defecto «Propuesta Polydata AI System»; sin logo de módulo), `meta`, `destacado` (la frase "estamos convencidos…"), **`modulos_propuestos`** (lista `{modulo, paquete, descripcion}`: cada módulo con su paquete ARM; si no das `descripcion`, sale la misma del menú del PAIS, por ejemplo «Replenisher: Optimización de niveles de inventario.»; cada módulo va en una tarjeta redondeada con fondo tenue del color de su eje, nombre en azul marino, descripción y al final «Paquete ARM Mensual» con una línea fina arriba; las barras y el cuadrito de «Módulos propuestos» van en turquesa fuerte), `opciones` (tabla opcional `{paquete, actualizacion, reentrenamiento_monitoreo, inversion}`, solo si la persona da los montos), `adjuntos` (etiqueta del PDF adjunto; por defecto «PDF · Se adjunta la propuesta de Polydata AI System»; escríbela como frase clara, por ejemplo «Se adjunta la propuesta de Polydata AI System para <Cliente>»), **`liga`** (si la propuesta está en Drive u OneDrive: sale un botón que abre la liga, y `boton` es su texto), `nota`. El PDF de la propuesta va en `archivos`.

## cobranza
`tipo`: `facturas_arm` (facturas ARM del mes, con `mes` y `modulos`) o `factura_desarrollo` (con `mes` y `proyecto`). Piden acuse de recibo (`cierre`). Las facturas van en `archivos`.

## activacion
Ciclo de vida del servicio ARM. `evento`: `activacion`, `ajuste`, `suspension`, `reactivacion`, `terminacion` (cada uno con su etiqueta de color fija).

| Evento | Datos que lleva |
|---|---|
| `activacion` | Paquete, monto, fecha de inicio, próxima factura (se envía, monto, periodo). **La plantilla oficial no ha llegado**; este formato sale de "Facturación ARM (con ajuste)" |
| `ajuste` | `comparativo` antes/ahora (paquete, monto, inicio) y próxima factura con esquema anterior y nuevo (prorrateo por días) |
| `suspension` | Paquete, monto (con 10 % de descuento si aplica), fecha de suspensión, última factura. La plantilla original decía "fecha de terminación": por confirmar |
| `reactivacion` | Paquete, monto con 10 % de descuento, fecha de reactivación, próxima factura |
| `terminacion` | Paquete, monto, fecha de terminación, última factura y su estado (pendiente de pago) |

`detalles` = filas `[campo, valor]`; `facturas` = bloques `{titulo, tarjetas[{etiqueta, valor}], filas[[campo, valor]]}`.

## aviso
Comunicado a un cliente o al equipo: una novedad, un cambio o algo que se pide.

Campos: `titulo`, `meta` (opcional), `saludo`, `destacado` (lo principal, en una o dos líneas), `secciones` (lista de `{titulo, items}`; cada item es texto o `{etiqueta, texto}`), `liga` y `boton` (si hay una liga que abrir), `adjuntos` (etiqueta de lo adjunto), `nota`, `ctx` (texto del encabezado a la derecha; por defecto «Aviso · cliente» o «Aviso»). No inventes fechas ni datos: lo que falte va como `[texto]`.
