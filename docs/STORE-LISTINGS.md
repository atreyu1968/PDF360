# Material preparatorio de publicación — PDF360

Estado: borradores, no enviados a revisión. Adaptar al comportamiento verificado de la versión definitiva y a los requisitos vigentes de cada tienda.

## Chrome Web Store y Edge Add-ons

Nombre: PDF360

Descripción breve: Abre documentos PDF en tu propio servidor PDF360 y accede a herramientas de edición y conversión.

Descripción larga: PDF360 conecta el navegador con una instalación web de confianza de PDF360. Permite seleccionar un PDF local, recuperar enlaces HTTPS compatibles con permiso del usuario y abrir documentos en Studio. Desde el menú ofrece accesos a unión, división, compresión, OCR, escáner e IA opcional. Requiere configurar el origen HTTPS de una instalación compatible. No se garantiza acceso a documentos privados protegidos por cookies ni funcionamiento sin conexión. No contiene publicidad ni un servicio remoto propio de almacenamiento de documentos.

Finalidad única: facilitar la apertura de PDF en PDF360 y el acceso a sus herramientas documentales.

Justificación de permisos:
- activeTab: leer la URL de la pestaña activa tras acción del usuario.
- contextMenus: añadir Abrir enlace con PDF360.
- storage: conservar el origen configurado y la URL de importación pendiente durante la sesión.
- scripting: transferir el documento a la pestaña PDF360 de destino comprobando origen, ruta e identificador aleatorio.
- optional_host_permissions https://*/*: solicitar permisos por origen al recuperar un PDF o conectar con el servidor configurado; no concedidos globalmente al instalar. Explicar por qué el servidor y los orígenes varían.
No se solicita permiso global obligatorio de lectura de páginas. No se debe declarar que no se manipulan datos: el complemento sí trata contenido documental y URLs por acción del usuario. Completar las declaraciones exactas de cada tienda con la revisión de red.

## Google Workspace Marketplace

Nombre: PDF360 para Google Drive.
Descripción breve: Abre documentos seleccionados en PDF360 y guarda copias editadas en Google Drive.
Descripción: Panel lateral que presenta acciones para documentos compatibles. Transfiere identificadores seleccionados a la aplicación web autohospedada; la autorización separada drive.file permite leer archivos concretos y crear nuevas copias. No sobrescribe el original. Docs, Sheets y Slides se exportan a PDF. Requiere configuración de Google Cloud y un servidor PDF360 compatible.

Scopes:
- drive.addons.metadata.readonly: metadatos de los elementos seleccionados para la interfaz del complemento.
- drive.file: autorización web de archivos compartidos con la aplicación, lectura y creación de copias.
No solicitar acceso completo a Drive. Confirmar manifiesto y comportamiento con cuenta de prueba real.

## Datos a completar por el responsable antes de publicar
Identidad y contacto, página pública de soporte, URL HTTPS definitiva, política legal de privacidad y derechos, condiciones de tratamiento, conservación, declaraciones de datos de cada tienda, cuentas de desarrollador, configuración OAuth/Marketplace, capturas reales de la versión final. Usar /es/addons/privacy/ como información técnica inicial, no como sustituto de una política legal completa. No afirmar cumplimiento del RGPD ni aprobación por Google/Microsoft sin evidencia. No utilizar documentos reales en capturas.
