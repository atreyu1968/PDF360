# PDF360 AI v0.7.0 preliminar

Ruta /es/ai/. Extrae localmente hasta 3 PDF, 25 MB por archivo, 60 páginas y 60.000 caracteres. Revisión manual del texto, ocho plantillas de análisis y copia del prompt sin API. PDF escaneado requiere OCR previo. No se integra OCR automático.

## Activación opcional (solo en servidor propio de confianza, con HTTPS)

```sh
docker compose -f compose.yaml -f compose.ai.yaml up -d --build
```

En Coolify usar Docker Compose con ambos servicios y publicar únicamente el puerto 80 del servicio pdf360. Si la instalación no admite archivos Compose superpuestos, combinar los servicios en un único fichero. El servicio pdf360-ai no requiere puerto publicado ni clave de servidor. La clave personal se mantiene en estado temporal del navegador, se transmite por HTTPS al proxy de la instalación y a OpenAI para cada solicitud. No se incorpora almacenamiento de claves, prompts ni resultados. No se puede garantizar que el administrador de un servidor o un proxy externo no registre solicitudes. No activar en un servicio público sin control de acceso y límites adicionales. El conector usa un destino fijo, sin URLs arbitrarias, y dos consultas simultáneas. Solicita store:false, lo que no equivale a garantía de retención cero por parte del proveedor. Revisar condiciones de tratamiento y costes. El modelo es editable; comprobar disponibilidad en la cuenta API.

Cada consulta requiere confirmación del usuario en la interfaz. No se envían archivos PDF completos sino texto e instrucciones revisados. La API y las respuestas pueden incurrir en costes y errores. La cancelación no garantiza que el proveedor no haya procesado una solicitud. La prueba de proxy utiliza un proveedor simulado, sin tráfico real ni cargos. Falta prueba real de integración y auditoría de red. Las respuestas requieren revisión humana. Solo OpenAI en esta fase; otros proveedores y administración pendientes.
