# Guía de desarrollo

## Arranque

1. Instala Node 20 y npm 10.
2. En la raíz del repositorio ejecuta `npm ci`.
3. Arranca Vite con `npm run dev`.

## Cambios de banco

Edita `src/data/questions.ts`. Mantén ID estable cuando el contenido no cambie de significado. Cada alternativa debe ser única; conserva una solución inequívoca y explica por qué. `validateBank()` y Vitest comprueban estructura, duplicados literales y respuestas indexadas.

## Verificación local

- `npm test`: reglas y datos.
- `npm run build`: tipado y bundle PWA.
- `npm run test:e2e`: Chromium de escritorio y perfil móvil emulado, incluye flujo offline; requiere haber instalado el browser de Playwright con `npx playwright install chromium`.
- `npm run test:all`: pruebas unitarias y de navegador.

No se debe interpretar el éxito técnico como validación psicométrica.
