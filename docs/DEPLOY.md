# Despliegue de PDF360 (versión preliminar)

## Coolify

1. Crear un recurso Application desde el repositorio público https://github.com/atreyu1968/PDF360, rama main.
2. Elegir Dockerfile como método de compilación, directorio raíz y puerto interno 80.
3. Configurar el argumento de compilación SITE_URL con el origen HTTPS definitivo.
4. Asignar el dominio en Coolify y configurar el túnel Cloudflare hacia el proxy de Coolify según la red existente. No abrir el puerto 80 a Internet directamente.
5. Deploy. Revisar los registros de compilación y el healthcheck. No dar por concluida la instalación hasta validar el resultado.
6. Acceder a /es/ y /es/studio/. Verificar que /pdf360-source.tar.gz y /LICENSE.txt son accesibles.

## Docker local

```sh
git clone https://github.com/atreyu1968/PDF360.git
cd PDF360
docker build -t pdf360:0.1.0 .
docker run --rm -p 127.0.0.1:8080:80 pdf360:0.1.0
```

Abrir http://127.0.0.1:8080/es/ para prueba local. La producción requiere HTTPS. La construcción descarga el código original fijado en UPSTREAM.lock y aplica scripts/brand.mjs. No requiere base de datos. El proceso de compilación puede requerir bastante RAM y disco; medir antes de fijar recursos.

## Comprobaciones antes de producción

- Carga de portada, Studio, catálogo y cambio de idioma.
- Unir y dividir dos PDF sintéticos, comparar páginas y verificar descarga.
- OCR, conversión, firma, documentos protegidos y errores de memoria.
- Cabeceras COOP/COEP, WASM y workers; comprobar red del navegador para detectar servicios externos y verificar que no se transmiten documentos.
- Revisar almacenamiento local y archivos recientes; no afirmar cumplimiento RGPD sin auditoría.
- No usar documentos personales en pruebas preliminares.
- Revisar licencias de dependencias y acceso al código correspondiente.

## Actualización

No actualizar automáticamente el motor original: cambiar UPSTREAM.lock en una rama de pruebas, comprobar que el parche sigue siendo aplicable y validar antes de incorporar a main. Coolify puede desplegar los cambios del repositorio. Conservar la imagen anterior para revertir.

Estado: configuración inicial publicada; compilación, pruebas y despliegue pendientes.
