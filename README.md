# PDF360

Herramientas PDF profesionales para uso personal, educativo y profesional. Proyecto web autohospedado, en castellano.

## Estado: 0.9.0 candidata a estable

Integración reproducible del motor [PDFCraft Tool](https://github.com/PDFCraftTool/pdfcraft), fijado en UPSTREAM.lock. El Dockerfile obtiene la revisión exacta y aplica una primera capa de marca PDF360, idioma español inicial, colores y favicon. No es aún una versión probada ni desplegada. El código original no se ha copiado íntegramente al repositorio.

## Instalación completa en Coolify

[Configuración unificada](compose.coolify.yaml) · [Guía paso a paso](docs/COOLIFY.md). Incluye panel de administración y el servicio opcional de IA, inicialmente deshabilitado. La integración Docker se prueba sin contactar al proveedor.

## Instalación

Consultar [manual de despliegue en Coolify y Docker](docs/DEPLOY.md). Puerto interno 80. Dominio provisional: pdf360.redfp360.net. No precisa base de datos para esta fase.

## Editor Studio

[Adaptación y pruebas de Studio](docs/STUDIO.md). La versión 0.3.0 añade la traducción inicial de los controles y pruebas de importación, representación y exportación de un PDF de dos páginas en Chromium.

## Conversiones y OCR

[Adaptación y pruebas de conversión](docs/CONVERSION.md). OCR en español por defecto y prueba de ida y vuelta Word/PDF preparada.

## Seguridad documental

[Limitaciones y pruebas de firma y redacción](docs/SECURITY.md). La comprobación de integridad no acredita confianza jurídica ni cualificación.

## Escáner e instalación

[Escáner documental e instalación PWA](docs/MOBILE.md). Captura mediante selector nativo, galería, ordenación, giro y exportación PDF. Pruebas pendientes.

## PDF360 AI

[Configuración y límites del asistente](docs/AI.md). Extracción local y prompts copiables sin clave; conector OpenAI opcional y deshabilitado en el despliegue base.

## Administración

[Configuración del panel privado](docs/ADMIN.md). Administración opcional con credencial propia y configuración persistente de límites de IA; sin almacenamiento documental.

## Validación de Office y OCR

[Plan de aceptación de v0.9.0](docs/ACCEPTANCE.md). Pruebas independientes de Excel, PowerPoint y OCR real. No se considera versión estable hasta completar las comprobaciones.

## Verificación

[Pruebas y procedimiento](docs/TESTING.md) · [GitHub Actions](https://github.com/atreyu1968/PDF360/actions). La compilación Docker y las comprobaciones HTTP de la revisión v0.2.0 b59bf530 finalizaron correctamente ([ejecución](https://github.com/atreyu1968/PDF360/actions/runs/48171023824)). Las nuevas pruebas de navegador y procesadores de v0.3.0 todavía deben finalizar correctamente.

## Hoja de ruta

- [x] Repositorio y configuración de integración del motor.
- [x] Primera capa de marca e idioma español.
- [ ] Compilar y realizar pruebas funcionales.
- [ ] Auditoría de traducción, enlaces, privacidad y licencias.
- [x] Nuevo escritorio en español, búsqueda y filtros adaptables.
- [x] Manifiesto e iconos iniciales para instalación web.
- [x] Configuración de compilación y comprobaciones HTTP en GitHub Actions.
- [ ] Validar instalación PWA en dispositivos, funcionamiento offline y experiencia móvil.
- [ ] Evaluar OCR, firma, conversiones y edición Studio.
- [ ] IA opcional y panel de administración, tras evaluar seguridad.
- [ ] Manual con capturas reales.

## Código y licencias

PDF360 se basa en PDFCraft Tool, AGPL-3.0. Se conservan sus avisos y licencia; las modificaciones derivadas se ofrecen bajo AGPL-3.0. La imagen propuesta incluye la fuente correspondiente del motor modificado y la capa de construcción en /pdf360-source.tar.gz y la licencia en /LICENSE.txt. Revisar las licencias de componentes adicionales antes de distribuir. PDF360 no es el proyecto oficial PDFCraft ni está afiliado a sus autores.

El objetivo es procesar documentos en el navegador cuando sea posible. El comportamiento efectivo de red, almacenamiento y seguridad debe verificarse antes de utilizar documentos sensibles.

## Manual de usuario y capturas reales

- [Manual de usuario en castellano](docs/USER.md).
- [Registro de aceptación y seguridad](docs/RELEASE-CHECKLIST.md).
- [Capturas reales de la ejecución satisfactoria v0.8.0](https://github.com/atreyu1968/PDF360/actions/runs/48175793140/artifacts/16224022733) (ZIP de GitHub Actions sujeto a caducidad y acceso).

## Complementos (rama integrations-v1.1)

[Integraciones](docs/INTEGRATIONS.md) · [Google Cloud](docs/GOOGLE-CLOUD.md) · [Fichas de distribución](docs/STORE-LISTINGS.md). Centro local de descargas: `/es/addons/`. Paquetes generados con la imagen Docker, pendientes de validación de la revisión completa.
