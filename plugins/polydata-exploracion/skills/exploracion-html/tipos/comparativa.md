# Comparativa

**Úsalo cuando:** hay dos o más versiones de lo mismo para poner lado a lado: el modelo contra la propuesta de una persona, una versión contra otra, con y sin un cambio.
**No lo uses cuando:** solo hay una versión y la pregunta es sobre los datos (eso es **Exploración de datos**).

## Preguntas extra
- ¿Qué versiones se comparan y cómo se llama cada una? Usa los nombres que usa el equipo (v16, v24b, "propuesta de X").
- ¿Cuál es la referencia (la de hoy, la del cliente) y cuál la nueva?
- ¿Sobre qué unidad se compara? (un vendedor, una ruta, un mes, una planta)
- ¿Qué métricas importan para decidir?

## Esqueleto
1. **`h1`**: qué se compara y en qué periodo. "Ruta de octubre: Router vs. propuesta de X".
2. **Lo que se ve**: 3 a 5 frases con las diferencias principales, antes de cualquier tabla.
3. **En números**: tarjetas o tabla corta con las métricas clave por versión y la diferencia.
4. **Qué se compara**: qué es cada versión y qué cambia entre ellas, en una tabla o lista corta.
5. **Desglose**: día por día, semana por semana o por unidad, con columnas paralelas por versión.
6. **Mapa o gráfica** si hay geografía o tiempo.
7. **Casos puntuales**: lo que una versión hace y la otra no (visitas sin fecha, clientes sin visitar).
8. **Por confirmar**: lo que hay que preguntar a quien hizo la otra versión o al cliente.

## Componentes típicos
- Un color fijo por versión, el mismo en tarjetas, tablas, gráficas y mapa, con leyenda.
- Selector para cambiar de unidad (por ejemplo, de un vendedor a otro) si se repite la comparación.
- `<details>` para el detalle por elemento (calendario por cliente).

## Cuidado con
- Comparar en las mismas condiciones: mismo periodo, mismos datos de entrada. Si no es así, dilo arriba.
- Si se hacen varias comparativas iguales (una por vendedor), usa el mismo esqueleto y los mismos colores en todas.
