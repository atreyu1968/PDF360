# PDF360 Desktop — Windows x64, edición de prueba 0.1.0

Adaptación de la aplicación nativa Tauri 2/Rust de PDFCraft, no una ventana que carga el servidor PDF360. Se reutiliza el motor fijado en UPSTREAM.lock y la revisión web c8402da validada previamente. La interfaz se sirve desde el propio ejecutable mediante loopback 127.0.0.1. No requiere Docker, Proxmox, Coolify ni servidor externo.

## Descarga e instalación
En Actions, elegir PDF360 Desktop Windows y descargar el artefacto PDF360-Desktop-Windows-x64 de una ejecución satisfactoria. Contiene:
- PDF360-Windows-x64-Setup.exe (instalador NSIS)
- PDF360-Windows-x64.msi (instalador MSI)
- PDF360-Windows-x64-Portable.zip (descomprimir en carpeta con permisos de escritura)
- código fuente correspondiente, licencia y sumas SHA-256.

Windows 10/11 x64 y Microsoft Edge WebView2 Runtime. La edición portable no instala el programa; sí puede necesitar el runtime y conserva el perfil de WebView2 en data/ junto al ejecutable. No se garantiza que no existan otros registros o temporales del sistema. Los binarios de prueba no están firmados con certificado comercial. No deshabilitar protecciones de Windows: comprobar procedencia y hash.

## Funciones
Escritorio español, Studio, unión, división, organización, conversiones, OCR, seguridad, escáner por imágenes y flujos. El asistente IA prepara prompts localmente; el conector de IA y la administración web no forman parte del servicio local. Google Drive y extensiones pertenecen a la rama integrations-v1.1. No requieren instalarse para usar Desktop. Algunos motores y modelos pueden necesitar recursos externos; no declarar funcionamiento íntegramente offline hasta probarlo. La impresión nativa original puede generar PDF temporales del sistema; auditoría pendiente. El acceso nativo a archivos se restringe a rutas elegidas en diálogos, y se desactiva el comando nativo Windows que abría URL por cmd.exe. Revisar la seguridad del loopback y las dependencias antes de documentos sensibles.

## Pruebas
El workflow compila el frontend, comprueba los binarios WASM de Office, compila Tauri, exige ventana PDF360 y respuesta local española, y genera instaladores y portable. No equivale a instalar el MSI o NSIS en un equipo limpio ni a probar todas las operaciones nativas. Pendientes: apertura y guardado reales, impresión, modo offline, permisos, instalación portable física, antivirus/firma de código, macOS y Linux. No hay compilación satisfactoria todavía al publicar esta primera revisión.

## Construcción
Rama desktop-v1.0; consultar .github/workflows/desktop.yml. Windows runner, Node 22, Rust estable, toolchain MSVC y WebView2. El flujo obtiene la revisión exacta de PDFCraft y aplica las capas PDF360. Se conserva AGPL-3.0 y se distribuye el código fuente correspondiente.

## Incidencia de compilación Windows
La primera ejecución (48181517546) falló antes de compilar por un anclaje de texto no encontrado al aplicar el escritorio. Se desactiva autocrlf en la descarga del motor y se normalizan los archivos de texto a LF antes de aplicar las capas. Esta hipótesis se comprobará en la siguiente ejecución; no se han generado binarios todavía.

## OCR local
La siguiente revisión incorpora el worker y los binarios WASM de Tesseract desde las dependencias fijadas, y modelos spa/eng de los paquetes 1.0.0 de @tesseract.js-data. Los archivos se descargan durante la compilación, no durante el uso de esos idiomas en Desktop. Otros idiomas se rechazan con un mensaje explícito en el procesador nativo. Se exige presencia de worker y modelos en el frontend generado. Falta validar reconocimiento real con la red externa deshabilitada; la inclusión de recursos no acredita funcionamiento offline completo. No se cancela la compilación anterior en curso.

## Comprobación independiente de paquetes en Windows

Una vez descargado y extraído el artefacto de una compilación satisfactoria, usar el script de este repositorio desde PowerShell:

```powershell
.\scripts\verify-desktop.ps1 -PackageDirectory 'C:\PDF360\descargas'
```

Comprueba los hashes de los cinco archivos requeridos, la cabecera PE del instalador, la cabecera MSI, las entradas del ZIP portable y el ejecutable x64. No instala ni ejecuta por defecto. Tras verificar la procedencia de los binarios, se puede añadir `-LaunchPortable` para comprobar una ejecución en carpeta temporal, ventana, servidor loopback del propio proceso y perfil local. No desactivar políticas de seguridad de Windows. Los hashes verifican integridad respecto del manifiesto, no autenticidad del editor. El script no se ha ejecutado aún en Windows; no sustituye pruebas de instalación, edición, OCR offline o impresión.

La corrección de finales de línea ha superado la aplicación de overlays en 48181776307. La compilación de esa revisión y la que añade OCR local continúan sin resultado final al redactar esta nota.
