# Registro de aceptación y seguridad — 0.9.0

## Evidencia confirmada
- v0.6.0 (2c24fa6): ejecución 48174539935, éxito.
- v0.7.0 (74456fd): ejecución 48175337213, éxito.
- v0.8.0 (5933487): ejecución 48175793140, éxito.
- v0.9.0 (ac8e54e): compilación y arranque correctos; pruebas ampliadas en curso al redactar este registro.
- Integración completa (c5354b6): en ejecución al redactar este registro.

## Riesgos y criterios antes de producción
| Área | Comprobación pendiente |
|---|---|
| Datos personales | Inspeccionar tráfico de red, incluidos GET, workers, recursos externos, proxies y registros; no asumir privacidad absoluta. |
| Claves | Confirmar ausencia de persistencia y registros de credenciales; proteger con HTTPS y acceso privado. |
| IA | Confirmar consentimiento y límites; no habilitar públicamente sin controles de acceso. |
| Firmas | Validación independiente de múltiples revisiones, algoritmos, cadena, revocación y sello temporal. |
| Redacción | Comprobar texto, imágenes, metadatos, adjuntos y objetos anteriores. |
| Cifrado | Verificar apertura con contraseña correcta, rechazo de contraseña incorrecta y conservación del contenido. |
| PWA | Instalación física en Android/iOS y escritorio, gestión de caché y actualizaciones. |
| Cámara | Captura física, orientación y memoria en dispositivos reales. |
| Accesibilidad | Teclado, lector de pantalla, contraste y zoom. |
| Dependencias | Revisar vulnerabilidades, licencias y versiones del motor original y de los contenedores. |
| Despliegue | Verificar dominio, TLS, políticas de acceso, aislamiento de puerto 8787 y copia de configuración. |

No declarar v1.0.0 estable hasta verificar la revisión candidata y documentar las limitaciones que permanezcan. Una prueba unitaria o de navegador no es una certificación normativa. Evitar datos reales durante la aceptación.

## Incidencias posteriores
La revisión ac8e54e superó Office y OCR (48176214617). Las revisiones siguientes superaron integración Docker pero fallaron intermitentemente al habilitar el botón de conversión de Office. Se añade espera explícita de hidratación React en el selector de archivos de las pruebas, como hipótesis de corrección; requiere confirmación por CI. No se elimina ninguna prueba ni se considera resuelta todavía.
