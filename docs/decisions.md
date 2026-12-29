# Registro de decisiones técnicas

## 2026-12-29 · Versión 0.1

- Se eligió React, TypeScript y Vite para mantener una aplicación client-side modular.
- Se usa CSS propio en lugar de Tailwind para limitar el árbol de dependencias inicial y controlar la interfaz completa.
- Se implementa persistencia local primero; las respuestas no se envían a servicios externos.
- Se crean gráficos SVG locales y CSV; la salida PDF usa el diálogo de impresión y evita cargar un generador adicional.
- La evaluación completa usa diez ejercicios por cada uno de nueve dominios. La biblioteca suma 200 preguntas base y 1.840 variantes generadas por reglas. En la prueba numérica se seleccionan diez subcategorías distintas y se incluyen cuatro formatos avanzados nuevos; la equivalencia y dificultad no están comprobadas empíricamente, así que el banco y la puntuación continúan siendo exploratorios, no normados.
- La aplicación no incluye una ruta admin de fachada. Un panel real requeriría autenticación y autorización de backend.
- El despliegue no se inicia desde el proyecto. Netlify/GitHub y el dominio necesitan configuración autorizada por la propietaria.
