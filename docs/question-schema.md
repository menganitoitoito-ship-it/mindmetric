# Esquema de pregunta

Cada `Question` contiene:

- `id`: identificador estable y único.
- `domain` y `subcategory`: área y destreza explorada.
- `difficulty`: iniciación, intermedio o avanzado (orden de selección, todavía no dificultad calibrada).
- `prompt`, `options` y `correctIndex`: enunciado y alternativas con índice de solución.
- `explanation`: justificación breve que se muestra al revisar la respuesta.
- `recommendedSeconds`: tiempo de referencia o límite de comparación.
- `capability`, `scoring` y `difficultyRationale`: metadata explicativa.
- `source`: `scored` o `practice`, para mantener separadas las colecciones.

Añadir ítems como datos en `src/data/questions.ts`. No reutilizar texto de pruebas comerciales. `validateBank()` revisa ID/enunciado duplicado, alternativas no repetidas, índice válido y explicación presente. La validación de contenido matemático y ambigüedad requiere además revisión editorial y pruebas del caso concreto.
