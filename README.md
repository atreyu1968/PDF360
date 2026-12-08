# PDF360

**Todo lo que necesitas para tus documentos PDF.**

Proyecto de aplicación web autohospedada, orientada a la privacidad, al uso profesional y educativo, con interfaz en castellano de España.

## Estado

Fase inicial de planificación. Este repositorio todavía no contiene una aplicación compilada ni probada.

## Base técnica propuesta

- [PDFCraft Tool](https://github.com/PDFCraftTool/pdfcraft): herramientas PDF en el navegador, licencia AGPL-3.0. Referencia inicial: commit `599f9f98627ed00df0c9d4763a4831455d417869`.
- [PdfCraft de ArtCraft](https://github.com/storytold/pdfcraft): candidato a evaluar para edición avanzada; revisar compatibilidad y licencias antes de integrar.
- Despliegue Docker en Coolify sobre Proxmox, acceso HTTPS mediante Cloudflare Tunnel.
- Dominio propuesto (pendiente de configurar): `pdf360.redfp360.net`.

## Hoja de ruta

- [ ] Importar y verificar el motor original, conservando avisos y licencias.
- [ ] Personalizar marca, navegación y traducciones.
- [ ] Validar unión, división, compresión, organización y conversiones PDF.
- [ ] Evaluar edición avanzada, OCR y firma electrónica.
- [ ] Adaptar la interfaz a móvil y PWA.
- [ ] Evaluar IA opcional con consentimiento y configuración segura.
- [ ] Preparar Docker, documentación, pruebas y despliegue en Coolify.

## Privacidad

Priorizar procesamiento en el navegador. Cualquier tratamiento remoto deberá distinguirse claramente y requerir información y controles adecuados. No incorporar analítica ni almacenar documentos por defecto.

## Licencias

No se concede una licencia nueva sobre el código de terceros. La distribución y las modificaciones derivadas de PDFCraft Tool deberán respetar AGPL-3.0, incluidos avisos y oferta del código fuente correspondiente cuando proceda. Conservar licencias y atribuciones de cada componente y no reutilizar marcas ajenas sin autorización.
