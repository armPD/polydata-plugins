# Exploración de datos

**Úsalo cuando:** hay una pregunta sobre los datos y la respuesta sale de cortarlos y graficarlos.
**No lo uses cuando:** se comparan versiones de un modelo (**Comparativa**) o se busca por qué un modelo falla (**Diagnóstico de modelo**).

## Preguntas extra
- ¿Cuál es la pregunta, en una frase? Va como título.
- ¿Por qué cortes conviene verlo? (por vendedor, oficina, tipo de cliente, mes…)
- ¿Hay un umbral o referencia que importe? (por ejemplo, "más de 2 h", "frecuencia semanal")

## Esqueleto
1. **`h1`**: la pregunta. "¿A qué distancia están los clientes de mayor frecuencia?"
2. **Los datos**: fuente, fecha de corte, cuántos registros, y "qué hay que saber" (exclusiones, supuestos, problemas de calidad).
3. **Resumen**: la respuesta corta, con 2 a 4 números clave.
4. **Cortes**: una sección por corte, cada una con su gráfica o tabla y una frase que diga qué se ve.
5. **Mapa** si hay ubicación.
6. **Casos a revisar**: los registros que salen del umbral o se ven raros.
7. **Lista completa**: tabla con buscador o filtros, al final.

## Componentes típicos
- Gráficas de puntos o barras en SVG, con línea punteada para el umbral.
- Tabla por rangos (por ejemplo, clientes por rango de distancia).
- Lista filtrable al final.

## Cuidado con
- Decir cuántos registros quedaron fuera y por qué.
- Si se compara contra una clasificación anterior, explicar en una línea cómo se calculaba cada una.
