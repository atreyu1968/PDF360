# PDF360 0.9.0 — criterios de aceptación

La revisión 2c24fa636712afa9d4ac634c095c323a90c43734 de v0.6.0 superó la compilación, 120 pruebas unitarias, Studio (apertura, exportación, rotación, deshacer y rehacer), galería del escáner y conversión Word/PDF/Word: https://github.com/atreyu1968/PDF360/actions/runs/48174539935.

La v0.9.0 amplía las pruebas independientes de navegador:

- Excel → PDF → Excel: libro válido y recuperación de conceptos e importe de una tabla ficticia.
- PowerPoint → PDF → PowerPoint: dos páginas y dos diapositivas en archivos válidos; no certifica editabilidad ni fidelidad de diseño.
- OCR de una imagen sintética con texto español: comprobar palabras y total. No sustituye una evaluación de escaneos difíciles.
- IA y administración: autenticación, límites y persistencia con proveedor simulado. Falta prueba de red Docker y API real.
- PWA, cámara física, privacidad, firma real, accesibilidad y seguridad: revisión manual pendiente.

Las pruebas deben terminar con éxito en la revisión que se publique como estable. No declarar cumplimiento legal ni privacidad absoluta. No usar datos personales ni certificados reales en CI. Las capturas de las pruebas se descargan como artefactos de GitHub Actions.

## Criterios de despliegue

Verificar HTTPS, dominio y rutas en Coolify; probar la configuración escogida. Mantener el servicio de IA deshabilitado salvo decisión explícita, con acceso restringido si se activa. No exponer el puerto interno del conector. Guardar la imagen anterior para revertir. No se ha desplegado en producción.
