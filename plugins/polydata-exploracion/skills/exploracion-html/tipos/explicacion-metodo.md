# Explicación de método

**Úsalo cuando:** hay que enseñar cómo funciona un algoritmo, un cálculo o una métrica, al equipo o al cliente.
**No lo uses cuando:** el método tiene un problema que se quiere arreglar (**Diagnóstico de modelo**).

## Preguntas extra
- ¿Quién lo va a leer y cuánta matemática aguanta?
- ¿Hay un ejemplo real y chico que se pueda seguir a mano?

## Esqueleto
1. **`h1`**: el método y para qué sirve. "Gradiente proyectado: cómo optimiza el plan de medios".
2. **Qué busca**: el objetivo en una o dos frases, sin fórmulas.
3. **El problema que resuelve**: qué se decide y con qué restricciones.
4. **El algoritmo completo**: lista numerada de pasos.
5. **Una sección por paso o idea clave**: qué hace, por qué, y la fórmula si ayuda.
6. **Verlo con un ejemplo**: el ejemplo chico, recorriendo los pasos con números.
7. **Cuándo para y límites**: criterios de paro, supuestos, cuándo no funciona.

## Componentes típicos
- Fórmulas con KaTeX o MathJax (desde cdnjs o jsdelivr) si son necesarias.
- Diagramas SVG paso a paso; un control para avanzar el ejemplo si ayuda.
- Pasos marcados con letra o número y referencia al paso del algoritmo.

## Cuidado con
- Explicar con palabras antes de cada fórmula.
- Usar los nombres de variables del código, o decir cuál corresponde a cuál.
