# Verificación técnica del piloto

La revisión integral, los hallazgos con gravedad, los límites psicométricos y las correcciones están en [`audit-report.md`](audit-report.md).

## Última ejecución

- `npm test`: 12/12 pruebas superadas, incluidas las claves de 40 ejercicios numéricos nuevos y la diversidad de las sesiones.
- `npm run build`: superado; se generaron 14 recursos precacheados para la PWA (292,77 KiB).
- `npm run test:e2e`: 14 pasadas y 2 omitidas por perfil de viewport contrario, sobre 16 casos entre Chromium escritorio y móvil emulado.
- `npm audit`: 0 vulnerabilidades conocidas.

Las pruebas confirman comportamiento de software, no validez, fiabilidad, equivalencia de formas, baremos ni medición de CI. Las pruebas móviles son emulación Chromium y no ensayos en teléfonos físicos.
