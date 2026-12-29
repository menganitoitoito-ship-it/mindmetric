# Composición y puntuación

## Composición actual

La evaluación completa usa 90 preguntas: diez de cada una de nueve áreas, distribuidas 3/3/4 entre iniciación, intermedio y avanzado. La selección se intercala por área para repartir el cambio de tarea. Una evaluación individual usa diez preguntas de una sola área con la misma distribución. Una semilla de sesión permite composición reproducible.

## Cálculo

- Acierto: 1. Incorrecta o sin contestar: 0.
- Precisión de área: aciertos / respondidas × 100.
- Índice de sesión: media aritmética de las precisiones de área presentes.
- Tiempo: mediana por área y suma descriptiva de tiempos; no resta puntos.
- La prueba de comparación sí termina la pregunta al superar su tiempo recomendado.

El índice es un porcentaje interno de rendimiento en los ejercicios de la selección. La interfaz también muestra un CI simulado con la regla arbitraria `70 + 0,6 × índice de sesión`; esa cifra no es una medición de CI, percentil ni puntuación tipificada, y no permite comparar personas. Diez ejercicios por área dan más cobertura que la versión anterior, pero no aportan una estimación psicométrica.

## Regla adaptativa de referencia

El motor expone `nextDifficulty`: dos aciertos seguidos permiten avanzar un nivel; un error reinicia la racha y desciende un nivel. La composición inicial no usa adaptación para preservar una selección fija y comparabilidad descriptiva. No se deben comparar puntuaciones de pruebas adaptativas y fijas como si compartieran dificultad equivalente.

## Desarrollo psicométrico pendiente

El número simulado actual no debe presentarse ni utilizarse como CI real. Para crear una estimación psicométrica harían falta población objetivo, consentimiento, una muestra suficiente y representativa, análisis de ítems, fiabilidad, validez, intervalos de incertidumbre y revisión profesional.

## Comparación entre sesiones

La interfaz compara la precisión de áreas coincidentes con la sesión anterior guardada. Muestra diferencia en puntos porcentuales, no una ganancia psicométrica: cada sesión puede seleccionar ítems diferentes y no hay modelo de equivalencia ni intervalo de error.
