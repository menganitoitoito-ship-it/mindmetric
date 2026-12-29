# Guía de despliegue

## Netlify

El repositorio está preparado con `netlify.toml`, que construye con `npm run build` y publica `dist`. `public/_redirects` resuelve rutas SPA y el build genera `manifest.webmanifest`, `sw.js` y recursos de instalación.

## GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` construye con `BASE_PATH=/<nombre-del-repositorio>/`, sube `dist` como artefacto de Pages y publica desde `main`. En `Settings → Pages`, la fuente debe ser `GitHub Actions`. El manifiesto y el service worker respetan la subruta del repositorio.

El workflow `.github/workflows/ci.yml` ejecuta audit, Vitest y Playwright en pushes y pull requests.

## Netlify

`netlify.toml` y `public/_redirects` publican `dist` y resuelven navegación SPA. Al compilar en la raíz, el valor por defecto de `BASE_PATH` es `/`.

Antes de la publicación pública, revisar privacidad/condiciones y el informe de calidad; Pages sirve bajo HTTPS, requisito para las funciones PWA.
