# Informe de calidad · piloto 0.1

## Resultado de verificación

- `npm test`: 7/7 pruebas unitarias superadas.
- `npm run test:e2e`: 12 pasadas y 2 omitidas porque cada una aplica solo al perfil de dispositivo contrario.
- `npm run build`: superado; TypeScript estricto y bundle PWA generado con 14 recursos precacheados.
- `npm audit`: 0 vulnerabilidades conocidas en el árbol final.

## Cobertura

Vitest compara la respuesta marcada de los 200 ítems con una clave editorial explícita, además de revisar estructura, duplicados, explicación, composición de nueve áreas, regla de adaptación, tiempo, precisión y diferencia entre sesiones.

Playwright prueba Chromium de escritorio y el viewport emulado Pixel 7. Verifica manifiesto/iconos, service worker y navegación offline, guardado/reanudación, realización de una prueba por área, informe con explicaciones, modo oscuro, navegación y ancho móvil, y evaluación completa de 90 preguntas con nueve áreas. La suite E2E incluye una revisión de errores JavaScript no capturados durante la evaluación completa.

La primera pasada reveló una expectativa errónea en una serie (26, no 56); la clave y la prueba se corrigieron. También se ajustaron la selección de nivel individual, el aislamiento de Vitest frente a Playwright y la escritura de artefactos de navegador en un disco casi lleno. Las últimas ejecuciones quedaron satisfactorias.

## Límites de la evidencia

La clave explícita comprueba que los datos y el índice de respuesta coinciden; no sustituye una revisión independiente de ambigüedad, calidad de distractores ni validez psicométrica. Las pruebas móviles son emulación Chromium, no ensayos en teléfonos físicos. La creación/actualización en Safari iOS, Android y escritorio reales requiere una comprobación manual posterior.

## Pendiente antes de publicación pública

- Revisión psicométrica externa, fiabilidad, validez, análisis de ítems y muestras normativas antes de informar percentiles o un CI válido; el número actual es solo una simulación matemática arbitraria.
- Revisión jurídica de política de privacidad, aviso legal y condiciones de uso; el piloto no afirma cumplimiento legal.
- Evaluación clínica, administrativa, creatividad puntuada, comparaciones estadísticas y sincronización de cuenta no están incluidas.
- Configurar GitHub/Netlify y autorizar publicación/dominio en las cuentas de la propietaria.
