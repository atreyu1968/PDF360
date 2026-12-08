# Administración PDF360 0.8.0

El panel /es/admin/ es opcional. La instalación básica no incluye el servicio de administración. Para activarlo, generar una credencial aleatoria de 64 caracteres hexadecimales, guardarla en un gestor de contraseñas y configurar únicamente su hash SHA-256 en el entorno de despliegue. Ejemplo en un servidor con OpenSSL:

```sh
TOKEN="$(openssl rand -hex 32)"
printf '%s\n' "$TOKEN"
export ADMIN_TOKEN_SHA256="$(printf '%s' "$TOKEN" | sha256sum | cut -d' ' -f1)"
unset TOKEN
docker compose -f compose.yaml -f compose.ai.yaml -f compose.admin.yaml up -d --build
```

En Coolify configurar ADMIN_TOKEN_SHA256 como variable secreta persistente y combinar los tres servicios/configuraciones Compose según la modalidad de despliegue. No publicar el puerto 8787. Proteger el acceso administrativo con Cloudflare Access o una red privada y HTTPS. No utilizar el servicio público sin controles adicionales. No guardar la credencial en GitHub. Rotar la credencial regenerando el hash y recreando el contenedor. El navegador mantiene la credencial en memoria, no en almacenamiento permanente. No hay cuentas multiusuario ni recuperación de contraseña en esta fase.

El volumen pdf360-admin-data almacena exclusivamente configuración de IA. La IA comienza deshabilitada cuando se activa el panel por primera vez. La API comprueba los límites en servidor. La opción de deshabilitar IA impide nuevas consultas, pero no cancela necesariamente las ya iniciadas. Los contadores son agregados y se reinician al reiniciar el servicio. No se almacenan archivos, prompts, respuestas ni claves API. El proxy y los operadores externos pueden tener sus propios registros.

El perfil compose.ai.yaml sin administración conserva su comportamiento anterior. Se mantiene la instalación base sin IA. La personalización global de marca, gestión de usuarios, módulos restantes, estadísticas persistentes y diagnóstico avanzado quedan pendientes. No se ha realizado una auditoría de seguridad ni una instalación real. Las pruebas nuevas comprueban autenticación, persistencia, límites y desactivación con un proveedor simulado.
