# Demos de Polydata AI System

Esta carpeta es de trabajo para armar **demos interactivas** con el plugin **polydata-demo-builder** (skill `demo-interactiva`).
Para cualquier demo, mockup o maqueta del PAIS usa ese skill: ya trae los componentes, las pantallas y los datos por giro,
así que **no hace falta re-explicar el estilo ni el proceso**. Cada demo vive en `demos/<nombre>/index.html`.

## Cómo trabajar (reglas fijas)

1. **Avisa que usas el plugin:** abre cada respuesta de demos con "Usando el plugin Polydata Demo Builder (skill demo-interactiva)".
2. **Explica en español y sin tecnicismos.** La persona no es desarrolladora.
3. **Pocos tokens:** edita con cambios puntuales, no reescribas archivos; no leas `demos/_base/` (se consulta con grep); una conversación por demo.
4. **Todo lo que se toque debe reaccionar** (filtros, filas, pestañas, aprobar/descartar, descargas), con datos locales. No dejes botones que solo digan "aquí se haría".
5. **Antes de cambiar una demo ya existente, guarda una copia** (`index.bak.html` en su carpeta). Cambios grandes (pantalla nueva, componente nuevo, cambiar el giro): pregunta antes.
6. **Datos ficticios siempre.** No uses ni muestres datos reales de clientes; si aparecen en un archivo, avisa en cuál sin copiarlos. La demo debe decir que son datos de ejemplo.
7. **Nada de `.env`, llaves, contraseñas ni credenciales:** no los leas, copies ni muestres; si aparece uno, solo avisa en qué archivo está.
8. **No inicialices git ni subas nada a ningún lado.** Compartir = mandar la carpeta `demos/<nombre>` junto con `demos/_base` en un zip, solo si la persona lo pide.
9. **Honestidad con el producto:** di qué pantalla existe de verdad en el PAIS y qué no (por ejemplo Pricer/Discounter es plan de descuentos). No muestres como existente algo que no existe sin avisar.

## Al empezar una demo nueva

Pregunta en una sola ronda lo que falte: cliente, módulo(s), giro de los datos, logo (PNG) y qué quiere ver funcionando.
