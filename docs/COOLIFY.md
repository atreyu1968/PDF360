# Instalación completa de PDF360 en Coolify

## Requisitos
Servidor Docker y Coolify, repositorio público https://github.com/atreyu1968/PDF360.git y dominio HTTPS. El dominio propuesto es pdf360.redfp360.net; adaptar al dominio real. No se precisa GPU. Medir RAM y disco de compilación; los motores WebAssembly pueden requerir una descarga considerable y memoria del navegador. La configuración completa incluye dos contenedores y un volumen de configuración.

## Preparar el acceso administrativo
En una terminal privada con OpenSSL y sha256sum:

```sh
TOKEN="$(openssl rand -hex 32)"
printf 'Credencial privada: %s\n' "$TOKEN"
printf 'Hash para Coolify: '
printf '%s' "$TOKEN" | sha256sum | cut -d' ' -f1
unset TOKEN
```

Guardar la credencial privada en un gestor de contraseñas; introducir únicamente el hash en Coolify. No enviar la credencial por correo ni guardarla en el repositorio. La IA comienza desactivada.

## Coolify
1. Crear un recurso Docker Compose desde el repositorio PDF360, rama main. Preferir una revisión que haya superado las pruebas de aceptación.
2. Seleccionar /compose.coolify.yaml como archivo Compose. Si la interfaz utiliza otro nombre para el campo, elegir el archivo indicado en la configuración del recurso.
3. Establecer SITE_URL con el origen HTTPS definitivo y ADMIN_TOKEN_SHA256 como variable secreta.
4. Asignar el dominio exclusivamente al servicio pdf360, puerto interno 80. No publicar el puerto 8787 ni exponer el servicio pdf360-ai a Internet.
5. Conservar el volumen pdf360-admin-data entre actualizaciones. No eliminarlo salvo que se quiera restablecer la configuración.
6. Configurar el túnel Cloudflare existente hacia el proxy de Coolify conforme a su red. No es necesario instalar otro túnel en el contenedor. Restringir /es/admin/ y /api/admin/ mediante Cloudflare Access o una red privada; antes de habilitar IA, restringir también /es/ai/ y /api/ai/ a usuarios autorizados. Comprobar que ninguna ruta alternativa permite eludir el acceso.
7. Deploy y revisar los registros y healthchecks. Abrir /es/, /es/studio/, /es/scan/ y /es/admin/.
8. Acceder con la credencial original. Confirmar que la IA está deshabilitada y guardar unos límites de prueba. Reiniciar solamente el contenedor de IA y verificar la persistencia.
9. Si se autoriza el uso de IA, habilitarla en el panel y probar con contenido ficticio y una clave API propia. Puede generar cargos. No utilizar documentación confidencial durante la aceptación.

## Actualizar y revertir
No activar el despliegue automático indiscriminado de main mientras haya versiones candidatas. Revisar GitHub Actions, conservar una referencia al commit anterior y respaldar el volumen de configuración. Desplegar la revisión aceptada; ante un fallo, volver a la revisión anterior y revisar compatibilidad de configuración. La instalación no almacena PDF en este volumen.

## Prueba local
Con Docker Compose instalado y ADMIN_TOKEN_SHA256 exportado:
```sh
docker compose -f compose.coolify.yaml up -d --build
```
El archivo no publica puertos en el host: para pruebas locales, añadir un override con un puerto ligado a 127.0.0.1, o utilizar el proxy de Coolify. No utilizar docker compose down -v en una instalación que deba conservar sus ajustes.

## Alcance
La configuración se publica para validación; no implica que se haya configurado Coolify, Cloudflare ni el dominio del usuario. La prueba automática de integración mantiene IA desactivada y no contacta con OpenAI. Una ejecución correcta no equivale a auditoría de seguridad.
