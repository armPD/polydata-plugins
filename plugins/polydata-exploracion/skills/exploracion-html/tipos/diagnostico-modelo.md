# Diagnóstico de modelo

**Úsalo cuando:** un modelo da resultados raros o que el cliente no cree, y hay que explicar por qué y qué cambiar.
**No lo uses cuando:** solo hay que explicar cómo funciona el método, sin un problema concreto (**Explicación de método**).

## Preguntas extra
- ¿Qué resultado se ve raro y quién lo señaló?
- ¿Dónde está el código del modelo? (repo, archivo, función)
- ¿Qué pruebas ya se hicieron?

## Esqueleto
1. **`h1`**: el problema y que hay propuesta. "Por qué el plan óptimo sale raro, y qué cambiaría".
2. **El síntoma**: el resultado raro, con la gráfica o el número que lo muestra.
3. **Una sección por causa**, cada `h2` como afirmación ("Cada medio se mide contra su propio gasto"). En cada una: qué hace hoy el modelo, por qué produce el síntoma y la prueba que lo demuestra.
4. **Lo que se probó y no arregla nada**, si aplica. Así nadie lo vuelve a intentar.
5. **Cambios propuestos, de menos a más invasivo**: qué toca cada uno, esfuerzo y qué se espera.
6. **Hoy contra propuesto**: lado a lado, con el mismo formato.
7. **Cómo saber si el modelo nuevo es mejor**: la métrica o prueba para validar.

## Componentes típicos
- Dos colores fijos: uno para "hoy" y otro para "propuesto".
- Riel de pasos o índice arriba si el documento es largo.
- Fórmulas cortas con tooltip o nota, no bloques largos.

## Cuidado con
- Separar lo que está probado de lo que es hipótesis.
- Citar el archivo o función del código cuando se dice "el modelo hace X".
