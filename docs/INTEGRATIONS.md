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

## Segunda revisión: selector y transferencia directa

Google Picker requiere habilitar Picker API y Drive API en el mismo proyecto Cloud, un cliente OAuth web, una clave de navegador restringida al origen HTTPS y a las API necesarias, y el número de proyecto (App ID). Véase https://developers.google.com/workspace/drive/picker/guides/web-picker. Introduzca los identificadores en la pantalla de Drive. Seleccione hasta diez archivos; prepare uno y pulse Abrir en Studio. La transferencia en memoria usa BroadcastChannel del mismo origen con un identificador aleatorio. Mantenga la pestaña Drive abierta. Studio devuelve una copia únicamente al pulsar Devolver copia a Drive; el panel exige seleccionar la copia y confirmar Guardar copia. No se transfiere el token OAuth al editor. El archivo se crea en Mi unidad, sin sobrescribir el original. Si falla el canal, use la descarga local y selección manual. La prueba automatizada usa documentos ficticios y no llama a Google. OAuth y Picker reales, compatibilidad física y panel lateral siguen pendientes.

## Configuración centralizada y panel lateral

Configurar en Coolify, antes de construir la imagen: GOOGLE_OAUTH_CLIENT_ID, GOOGLE_PICKER_API_KEY y GOOGLE_CLOUD_PROJECT_NUMBER. Son identificadores públicos de navegador, NO un secreto OAuth ni un token. Restringir la clave por referente HTTPS y API de Google Picker; revisar cuotas. La configuración se incluye en /pdf360-google.json y es visible públicamente. No introducir claves privadas. Los tres valores se requieren juntos, o los tres vacíos para modo de prueba manual. Recrear la imagen al cambiarlos. El enlace a Drive hace navegación completa para aplicar las cabeceras OAuth. El worker original se omite en esa ruta; si un navegador conserva un worker de una versión anterior, revisar y eliminar el registro antiguo desde las herramientas de desarrollo para la prueba. Studio conserva el aislamiento COOP/COEP.

### Instalar el complemento lateral (prueba privada)
1. Crear un proyecto Apps Script en https://script.google.com/ y copiar extensions/google-drive/Code.gs y appsscript.json (mostrar manifiesto desde configuración del proyecto).
2. Sustituir el dominio propuesto en PDF360_ORIGIN, logoUrl y openLinkUrlPrefixes si es diferente. El PNG del logo debe ser accesible públicamente por HTTPS.
3. Asociar el proyecto de Google Cloud correspondiente según los requisitos de Google y habilitar las API. Configurar el consentimiento para usuarios de prueba.
4. En Apps Script: Implementar > Implementaciones de prueba > Google Workspace Add-on > Instalar (los nombres pueden variar). Abrir Drive, recargar y seleccionar el icono PDF360.
5. Seleccionar PDF o documentos nativos y pulsar Abrir selección en PDF360. Los ID se entregan en un fragmento, no en la ruta HTTP. El complemento pide solo metadatos de los elementos seleccionados; no obtiene tokens ni descarga archivos. El cliente web usa su propia autorización drive.file. Si un archivo no está concedido a ese cliente, seleccionarlo expresamente con Google Picker. No se presupone que los permisos de ambos clientes se compartan.
6. Verificar apertura, devolución y copia con archivos ficticios. El despliegue de prueba y publicación Marketplace requieren cuenta y acciones del administrador. El manifiesto de Apps Script y su código están preparados, no instalados.

Referencias: https://developers.google.com/workspace/add-ons/drive/building-drive-interfaces ; https://developers.google.com/workspace/add-ons/concepts/workspace-scopes ; https://developers.google.com/workspace/drive/picker/guides/web-picker.

## Paquetes independientes

El workflow PDF360 extension packages construye dos ZIP (Chrome/Edge y Google Drive) y SHA256SUMS. Descárguelos desde el apartado Actions de esta rama. También pueden generarse con `sh scripts/package-extensions.sh` (zip, unzip y sha256sum). Los paquetes no están firmados ni publicados en las tiendas. [Configuración de Google Cloud](GOOGLE-CLOUD.md).

## Prueba de la extensión 0.2.1

La prueba `tests/chrome-extension.mjs` inicia Chromium con un perfil temporal y la extensión descomprimida, utiliza un proxy HTTPS local con certificado efímero, comprueba el rechazo de un archivo inválido y abre y exporta un PDF de dos páginas. En una copia temporal del manifiesto se concede exclusivamente el permiso de origen de loopback para evitar una ventana nativa de autorización no automatizable. El paquete distribuido conserva permisos opcionales. No valida el diálogo real de permisos ni Microsoft Edge ni enlaces externos autenticados. Las capturas se incorporan al artefacto de CI. No se utilizan cuentas ni documentos reales. Se precarga el origen configurado antes de solicitar permiso en el clic para evitar perder la activación del usuario.

## Centro de complementos

La página /es/addons/ ofrece ZIP generados dentro de la compilación Docker, sumas SHA-256, instrucciones y /es/addons/privacy/ con información técnica de privacidad. [Borradores de fichas de tienda](STORE-LISTINGS.md). La política legal y las declaraciones de las tiendas requieren validación del responsable de la instalación. No se han enviado fichas a revisión.
