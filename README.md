# Mindmetric

Aplicación web progresiva en español para explorar capacidades cognitivas mediante ejercicios originales. Esta versión guarda sesiones en el navegador y ofrece resultados orientativos. Muestra un CI simulado con una conversión matemática arbitraria, sin validez psicométrica ni uso clínico.

## Estado de esta entrega

- Interfaz responsive con modo claro y oscuro.
- Biblioteca de nueve áreas y evaluación breve equilibrada.
- Banco local versionado con 2.040 ejercicios: 200 preguntas base y 1.840 variantes generadas por reglas. En el área numérica hay series, porcentajes, ecuaciones y problemas de varias operaciones; la selección de diez ejercicios reparte las preguntas entre subcategorías. Su equivalencia no está comprobada.
- Corrección automática, niveles editoriales sin calibración empírica y límite de tiempo solo para comparaciones de símbolos.
- Guardado y recuperación local, historial, comparación descriptiva entre sesiones y borrado de datos.
- Informe con barras, mapa SVG, revisión de respuestas y exportación CSV.
- Vista de impresión preparada para guardar el informe en PDF desde el navegador.
- Manifiesto, iconos, caché offline y redirección SPA para Netlify.

La evaluación completa presenta 90 preguntas (10 por cada una de 9 áreas); una prueba individual presenta 10. El CI simulado se calcula como 70 + 0,6 × índice de sesión y solo sirve como número de demostración: no es una estimación real. No hay baremos, análisis de fiabilidad ni validación externa.

## Requisitos

- Node.js 20 (ver `.nvmrc`).
- npm 10 o superior.

## Instalación y desarrollo

```bash
npm install
npm run dev
```

Vite imprime la dirección local en la terminal. La aplicación no requiere cuentas, claves ni servicios externos.

## Comprobaciones

```bash
npm test
npm run build
npm run test:e2e
npm run test:all
npm run preview
```

Vitest valida estructura, claves indexadas, selección y puntuación; esto no acredita validez psicométrica. Playwright prueba Chromium de escritorio y un viewport móvil: PWA/offline, reanudación, resultados, explicaciones, teclado, modo oscuro y navegación móvil. El [informe de auditoría](docs/audit-report.md) detalla hallazgos, límites y resultados de esta ejecución.

## Publicación

Netlify puede publicar `dist` con `netlify.toml`. GitHub Pages usa `.github/workflows/deploy-pages.yml` y publica automáticamente al actualizar `main`. El workflow define `BASE_PATH` con el nombre del repositorio para que funcionen los recursos, el manifiesto y el service worker bajo una URL de proyecto. No se requieren variables secretas ni dominios personalizados.

## Privacidad

Las respuestas, sesiones y la preferencia visual se guardan con `localStorage` en el navegador. No se envían a una API ni a un servicio de IA. La sección Privacidad permite borrar los datos de Mindmetric. El almacenamiento del navegador no es un sistema cifrado; no conviene usar un perfil compartido si se quiere preservar la confidencialidad.

El producto aún no contiene una política legal revisada, aviso legal ni condiciones de uso formales. El texto de la aplicación describe el piloto, pero no declara cumplimiento legal. Esos documentos deben revisarse antes de una publicación pública.

## Estructura

```text
src/
  App.tsx                 Vistas y navegación
  data/questions.ts       Banco de ítems y validación estructural
  engine/evaluation.ts    Selección equilibrada y puntuación
  engine/storage.ts       Persistencia local y borrado
  engine/types.ts         Modelo de dominio
  styles.css              Sistema visual, responsive y print
  engine/evaluation.test.ts
public/                   Iconos PWA y fallback SPA de Netlify
docs/                     Arquitectura, puntuación, esquema y calidad
```

## Decisiones

- React + TypeScript + Vite. El sistema visual usa CSS propio para mantener dependencias pequeñas y controlar accesibilidad/responsive.
- Gráficos SVG propios y CSV nativo; la generación PDF usa el diálogo de impresión del sistema, evitando una dependencia de PDF en este piloto.
- Datos locales versionados; no se añade backend hasta que exista una necesidad y una decisión informada sobre privacidad.
- La adaptación queda documentada como regla del motor, pero la primera versión utiliza conjuntos fijos. Las diferencias entre sesiones son descriptivas; no hay equivalencia demostrada entre formularios.
