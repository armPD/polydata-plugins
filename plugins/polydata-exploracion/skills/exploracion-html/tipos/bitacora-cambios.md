# Bitácora de cambios

**Úsalo cuando:** hay que contar un rediseño o una serie de iteraciones: cómo estaba, cómo quedó, qué se probó y por qué se decidió así.
**No lo uses cuando:** se comparan resultados de dos versiones de un modelo con datos (**Comparativa**).

## Preguntas extra
- ¿Hay capturas o versiones del antes y el después? (ramas, commits, archivos)
- ¿Hubo cosas que se probaron y se descartaron?
- ¿Quién pidió los cambios y en qué conversaciones?

## Esqueleto
1. **`h1`**: qué se cambió y con qué. "Rediseño de la UI del agente con el skill de identidad".
2. **Antes y después**: lado a lado (capturas o la pantalla embebida), con un control para alternar.
3. **Cambio por cambio**: un `h3` por cambio, con qué se hizo y por qué.
4. **Ajuste por ajuste** de la parte que más iteraciones tuvo, si la hay.
5. **Se probó y se descartó**.
6. **Decisiones**: lo que resolvió una regla existente, lo que no aplica y lo que hubo que decidir.
7. **Paso por paso**: la secuencia de pedidos y a qué llevó cada uno.

## Componentes típicos
- Control antes/después (pestañas o deslizador).
- Capturas embebidas en base64 si son pocas; si son muchas, en una carpeta junto al HTML.

## Cuidado con
- El archivo crece rápido con capturas: redúcelas o comprímelas.
