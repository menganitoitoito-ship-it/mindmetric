# Esquema de pregunta

Cada `Question` contiene:

- `id`: identificador estable y único.
- `domain` y `subcategory`: área y destreza explorada.
- `difficulty`: iniciación, intermedio o avanzado (etiqueta asignada por posición o ciclo; no está calibrada empíricamente).
- `prompt`, `options` y `correctIndex`: enunciado y alternativas con índice de solución.
- `explanation`: justificación breve que se muestra al revisar la respuesta.
- `recommendedSeconds`: tiempo de referencia o límite de comparación.
- `capability`, `scoring` y `difficultyRationale`: metadata explicativa.
- `source`: `scored`, `generated` o `practice`.

Añadir ítems como datos en `src/data/questions.ts`. No reutilizar texto de pruebas comerciales. `validateBank()` revisa IDs únicos, enunciados duplicados con normalización de acentos/puntuación, cuatro alternativas únicas y no vacías, índice entero válido, explicación y tiempo. Esta comprobación estructural no certifica que la clave sea semánticamente correcta ni que haya una sola respuesta defendible. Hace falta revisión editorial y pilotaje.
