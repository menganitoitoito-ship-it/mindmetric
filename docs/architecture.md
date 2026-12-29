# Arquitectura

## Capas

- `src/data/questions.ts`: banco tipado, versión `2026.3` y comprobación estructural. No consulta red.
- `src/engine/types.ts`: tipos de pregunta, sesión, respuesta y resultados; nueve dominios visibles.
- `src/engine/evaluation.ts`: composición determinista, regla adaptativa de referencia y cálculo de precisión/tiempos.
- `src/engine/storage.ts`: historial, sesión activa y tema mediante claves versionadas en `localStorage`.
- `src/App.tsx`: composición de vistas y flujo de evaluación.
- `src/styles.css`: temas, layouts responsive, foco y salida de impresión.

## Flujo

1. La evaluación completa escoge diez ejercicios por área (tres etiquetados como iniciación, tres como intermedios y cuatro como avanzados) y los intercala. Una prueba individual usa la misma distribución en una sola área y prioriza subcategorías diferentes cuando el banco lo permite. En la prueba numérica quedan diez subcategorías distintas. Las etiquetas son editoriales y no calibraciones empíricas.
2. Cada respuesta se escribe en la sesión activa local. La comparación de símbolos tiene un límite propio; el resto no descuenta por tiempo.
3. Al concluir, se guarda la sesión y se calcula precisión por área, mediana descriptiva del tiempo y media de precisión por dominio con datos.
4. CSV se genera localmente. El informe PDF se obtiene mediante “Guardar informe PDF” y el diálogo imprimir/guardar del navegador. La comparación entre sesiones usa solo dominios presentes en ambas y comunica cambios descriptivos de precisión, aunque los ítems puedan ser distintos.

## Offline y PWA

`vite-plugin-pwa` crea el service worker y manifiesto en el build. Workbox almacena los recursos de la aplicación y usa `index.html` como fallback de navegación. El banco viaja en el bundle, así que las pruebas no dependen de red una vez visitada/instalada la app. La primera carga requiere conexión al host.

## Límites deliberados

No hay backend, autenticación, telemetría, sincronización, baremos, administración ni enlaces compartidos. El panel de administración no se incluye como ruta oculta: sin control de acceso de servidor no sería una frontera de seguridad real.
