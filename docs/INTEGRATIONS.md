# Complementos PDF360 — desarrollo v1.1

Rama integrations-v1.1, separada de main. Prototipo funcional pendiente de compilación y pruebas de navegador.

## Chrome y Edge
1. Descargue esta rama del repositorio y extraiga el ZIP.
2. En chrome://extensions (o edge://extensions), active modo desarrollador y Cargar descomprimida, eligiendo extensions/chrome.
3. En las opciones de la extensión configure el origen HTTPS de su PDF360 de confianza, desplegado desde esta rama.
4. Abra un PDF público HTTPS, pulse el icono y Abrir PDF de la pestaña actual. Revise la URL, autorice el origen y pulse Recuperar enlace. Alternativamente seleccione un archivo local. El botón Abrir en Studio solicita permiso del origen de PDF360 y transfiere los bytes a una pestaña de importación local. Confirme allí.
5. Los enlaces con autenticación, redirecciones o esquemas no HTTPS se descargan manualmente. No se envían cookies ni se intercepta navegación. Límite 15 MB. Solo se guarda el origen del servidor; la URL pendiente vive temporalmente en storage.session. No se almacena el contenido de documentos en la extensión.
6. Revise y revoque permisos de sitio desde el navegador cuando proceda. No está publicado en Chrome Web Store ni Edge Add-ons. No se ha probado físicamente.

## Google Drive
Requiere proyecto de Google Cloud propio, Drive API habilitada, pantalla de consentimiento y cliente OAuth tipo aplicación web, con origen JavaScript autorizado exacto (HTTPS). No se introduce secreto de cliente. Configure Drive UI integration: Open URL https://SU-DOMINIO/es/drive/ y MIME application/pdf; opcionalmente habilite importación de Docs, Sheets y Slides. Consulte https://developers.google.com/workspace/drive/api/guides/enable-sdk y https://developers.google.com/workspace/drive/api/guides/integrate-open. Autorice los usuarios de prueba y respete las restricciones de su organización.

Al abrir un archivo con la aplicación, Drive aporta el parámetro state con IDs. La página solicita autorización OAuth drive.file solo al pulsar los controles; comprueba el identificador de cliente y permite descargar los archivos autorizados como PDF. Los documentos nativos se exportan como PDF. Después se abre Studio manualmente y, al regresar a Drive, puede seleccionarse el resultado y guardarse como una copia en Mi unidad. No se sobrescribe el original ni se necesita el permiso global drive. Se utiliza una página exclusiva con COOP same-origin-allow-popups para OAuth; el resto conserva el aislamiento original. No se guardan tokens permanentemente. La identidad de Google carga su script únicamente tras acción del usuario. La configuración de Cloud y autorización reales no se han realizado. Google Picker, importación directa al editor desde Drive, copia en la carpeta original y panel lateral Workspace Add-on quedan pendientes. No está publicado en Marketplace. Google Docs/Sheets/Slides y unidades compartidas deben validarse con cuenta real. No utilizar documentos sensibles en esta fase.
