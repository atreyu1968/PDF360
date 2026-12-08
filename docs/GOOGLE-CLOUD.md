# Configuración de Google Cloud para PDF360

## 1. Proyecto
Abra https://console.cloud.google.com/ y cree un proyecto dedicado a PDF360. Anote su número de proyecto. Habilite Google Drive API y Google Picker API.

## 2. Consentimiento
Configure Google Auth Platform (marca, audiencia y acceso a datos). Para pruebas privadas, use usuarios autorizados o una audiencia interna si su organización lo permite. Solicite drive.file para la aplicación web; no solicite drive completo. El complemento lateral Apps Script utiliza drive.addons.metadata.readonly por separado. Configure los datos de contacto y páginas de información reales. No se ha realizado ninguna verificación de Google.

## 3. Cliente OAuth
Cree un cliente de tipo aplicación web, con origen JavaScript autorizado exactamente igual al origen HTTPS de PDF360 (sin ruta). El flujo web usa Google Identity Services token client; no se necesita secreto OAuth en el navegador. Copie solo el ID público.

## 4. Clave de Google Picker
Cree una clave de API para navegador. Restrinja la aplicación a los referentes HTTPS del dominio propio y las API a Google Picker API. Configure cuotas. La clave es visible en el navegador; nunca introduzca una clave secreta en el código ni en el repositorio.

## 5. Coolify
En la rama integrations-v1.1 seleccione compose.coolify.yaml y configure SITE_URL, ADMIN_TOKEN_SHA256 y las tres variables públicas GOOGLE_OAUTH_CLIENT_ID, GOOGLE_PICKER_API_KEY y GOOGLE_CLOUD_PROJECT_NUMBER. Reconstruya la imagen. Compruebe /pdf360-google.json sin secretos, /es/drive/ y /es/studio/. Verifique que Drive usa COOP same-origin-allow-popups y no está aislado; Studio conserva COOP/COEP.

## 6. Abrir con Drive
En la configuración de Drive UI integration del proyecto, indique URL de apertura https://SU-DOMINIO/es/drive/ y los tipos MIME admitidos. Revise las opciones de integración y autorización según la documentación oficial. Pruebe el acceso mediante Picker si la selección no concede permisos al cliente.

## 7. Complemento lateral
Cree proyecto Apps Script, copie los dos archivos de extensions/google-drive, adapte el dominio y asocie el proyecto Cloud cuando corresponda. Use la instalación de prueba de Google Workspace Add-on; no confunda este paso con publicación Marketplace. El dominio y logo deben ser reales y accesibles. Para distribución, configure y revise Marketplace SDK, consentimiento y requisitos de revisión.

## 8. Aceptación
Use únicamente documentos ficticios. Compruebe consentimiento, selección, apertura de PDF/Docs/Sheets/Slides, devolución de copia, guardado en Mi unidad, conservación del original, revocación y expiración. No se presupone que los permisos de Apps Script y OAuth web coincidan. No se ha creado un proyecto Cloud ni se ha probado una cuenta real.

Referencias oficiales:
- https://developers.google.com/workspace/drive/picker/guides/web-picker
- https://developers.google.com/workspace/drive/api/guides/integrate-open
- https://developers.google.com/workspace/add-ons/drive/building-drive-interfaces
