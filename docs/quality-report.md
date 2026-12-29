# Verificación técnica del piloto

La revisión integral, los hallazgos con gravedad, los límites psicométricos y las correcciones están en [`audit-report.md`](audit-report.md).

## Última ejecución

- `npm test`: 10/10 pruebas superadas.
- `npm run build`: superado; se generaron 14 recursos precacheados para la PWA.
- `npm run test:e2e`: 14 pasadas y 2 omitidas por perfil de viewport contrario, sobre 16 casos entre Chromium escritorio y móvil emulado.
- `npm audit`: 0 vulnerabilidades conocidas.

Las pruebas confirman comportamiento de software, no validez, fiabilidad, equivalencia de formas, baremos ni medición de CI. Las pruebas móviles son emulación Chromium y no ensayos en teléfonos físicos.
