# Manual de usuario de PDF360
**Edición 0.9.0 candidata a estable · castellano**

PDF360 permite organizar, editar y convertir documentos desde el navegador. Está basado en PDFCraft. Este manual describe el estado de la aplicación, no certifica que todas las herramientas hayan superado una auditoría.

## 1. Empezar
Abra el dominio asignado por el administrador, con HTTPS. No necesita cuenta para las herramientas locales. En la portada encontrará el editor Studio, escáner, flujos de trabajo, instalación y PDF360 AI. Busque por nombre o filtre por categoría. Para volver, use el enlace PDF360. Los documentos de trabajo deben conservarse también en una carpeta propia: cerrar el navegador puede eliminar el estado de edición.

## 2. Operaciones habituales
| Tarea | Procedimiento |
|---|---|
| Unir | Abra Unir PDF, seleccione los archivos, ordénelos, ejecute y descargue el resultado. |
| Dividir | Seleccione un PDF, indique páginas o intervalos, ejecute y descargue. |
| Organizar | Abra Organizar páginas, revise miniaturas y ajuste el orden; exporte. |
| Girar | Seleccione las páginas y el ángulo; descargue el resultado. |
| Comprimir | Elija un nivel, descargue y compare tamaño y legibilidad. |
| Marca de agua | Configure texto o imagen, posición y opacidad; aplique y revise. |

Conserve siempre el original. Compruebe el número, orden y contenido de las páginas descargadas.

## 3. Editor Studio
Desde la portada seleccione Abrir editor Studio. Importe uno o varios PDF. Cada archivo se presenta en su propia pestaña. Busque una herramienta en el panel lateral, revise sus parámetros y aplique la operación. Use Deshacer y Rehacer para recorrer el historial. Guardar PDF exporta la revisión actual; no sobrescribe automáticamente el original. Revise las advertencias de cambios sin guardar antes de salir. La descarga iniciada no garantiza que el archivo se haya conservado: compruébelo en la carpeta de descargas.

**Ejercicio de comprobación:** abra un PDF ficticio de dos páginas, gírelo 90°, guárdelo, deshaga el giro y vuelva a guardar con otro nombre. Compare ambos archivos.

## 4. Conversiones
Busque Word a PDF, PDF a Word, Excel a PDF, PDF a Excel, PowerPoint a PDF o PDF a PowerPoint. Seleccione el archivo, ejecute la conversión y descargue. La primera operación puede requerir cargar motores WebAssembly. Revise el resultado en el programa de destino. Convertir PDF a Office no garantiza recuperar fórmulas, estilos, vínculos, objetos editables ni estructura original. Los archivos complejos pueden perder fidelidad. La conversión Word/PDF/Word ha superado una prueba con texto ficticio; las pruebas ampliadas de Excel y PowerPoint aún deben confirmarse en la revisión candidata.

## 5. Escáner
Abra Escanear documento. Seleccione Cámara (si el dispositivo y el navegador ofrecen captura nativa) o Galería. Añada hasta 30 páginas, gire, ordene o elimine las imágenes con sus controles. Elija A4 automático o proporción original, escala de grises opcional y nombre de archivo. Descargue PDF y verifique las páginas. Las imágenes se reducen a un máximo de 2400 píxeles por lado mayor; no se garantiza soporte HEIC, detección de bordes ni corrección de perspectiva. Si desea reconocer texto, abra el PDF descargado en OCR. La galería ha sido comprobada en Chromium emulando móvil, no con una cámara física.

## 6. OCR
Abra Reconocimiento OCR, seleccione el archivo y los idiomas apropiados (español e inglés inicialmente). Elija PDF con texto seleccionable, texto, Markdown o JSON. Ajuste páginas y resolución si es necesario; ejecute, descargue y coteje nombres, importes, fechas y caracteres. No dé por exacto un resultado OCR. Los modelos de idiomas pueden requerir una descarga. La prueba con imagen real de la candidata está pendiente de confirmación.

## 7. Seguridad documental
- Para proteger con contraseña, conserve una copia sin cifrar en un lugar seguro y compruebe que el PDF protegido solicita la contraseña.
- Una firma dibujada o insertada como imagen no acredita por sí misma una firma criptográfica.
- La firma digital admite los formatos previstos por el motor original. No utilice certificados personales durante la aceptación.
- El validador realiza una comprobación criptográfica limitada; no comprueba revocación, confianza de la cadena, sellos de tiempo ni carácter cualificado.
- Para anonimizar, verifique que los datos no pueden recuperarse mediante selección de texto, extracción de imágenes, metadatos u objetos anteriores. No confunda cubrir texto con eliminarlo. La auditoría de redacción irreversible está pendiente.

## 8. PDF360 AI
Abra PDF360 AI. Seleccione hasta tres PDF de hasta 25 MB cada uno. Se extrae texto localmente (máximo 60 páginas y 60000 caracteres); si no hay texto, use antes OCR. Revise y elimine información innecesaria. Elija resumen, facturas, contratos, tablas, comparación, clasificación, informe o consulta libre. Puede copiar el prompt sin API. Si el administrador habilita el conector, introduzca su propia clave API, elija el modelo y autorice cada envío. La consulta transmite el texto revisado al servidor de PDF360 y a OpenAI, puede generar costes y requiere revisión humana. No introduzca datos confidenciales sin autorización y garantías adecuadas. La clave no se guarda por diseño de la aplicación; otros componentes de infraestructura pueden tener sus propios registros.

## 9. Instalar en el dispositivo
Pulse Instalar PDF360. Si el navegador no ofrece la instalación nativa, siga las instrucciones mostradas. En iOS use Safari y Compartir > Añadir a pantalla de inicio. En Chrome o Edge, use el menú de instalación si está disponible. No se garantiza el uso sin conexión. Las pruebas físicas en Android e iOS están pendientes.

## 10. Administración
El administrador utiliza /es/admin/ con la credencial privada configurada durante el despliegue. Puede consultar contadores desde el último arranque, habilitar IA y establecer los límites de caracteres y concurrencia. Cierre sesión al terminar. No comparta la credencial. Consulte [ADMIN.md](ADMIN.md) y [COOLIFY.md](COOLIFY.md).

## 11. Resolver problemas
| Incidencia | Actuación |
|---|---|
| No abre un PDF | Compruebe que es válido y si está protegido. Pruebe una copia ficticia pequeña. |
| Conversión lenta | Espere la carga del motor, cierre pestañas innecesarias y pruebe un archivo más pequeño. |
| No aparece la cámara | Utilice Galería; compruebe compatibilidad del dispositivo y navegador. |
| OCR sin texto | Revise idioma, resolución, orientación y calidad del escaneo. |
| IA no disponible | Compruebe si el administrador ha habilitado el conector; puede copiar el prompt. |
| Error al descargar | Revise permisos de descarga y espacio disponible. No cierre hasta verificar el archivo. |
| Error después de actualizar | Informe de versión, navegador, herramienta y mensaje al administrador, sin adjuntar datos personales. |

## 12. Capturas reales y evidencia
La ejecución satisfactoria de v0.8.0 generó el archivo ZIP **pdf360-browser-screenshots** (artefacto de GitHub Actions, sujeto a caducidad). No se incluyen imágenes simuladas como evidencia.
- [Ejecución verificada](https://github.com/atreyu1968/PDF360/actions/runs/48175793140)
- [Descargar capturas reales (requiere acceso a GitHub)](https://github.com/atreyu1968/PDF360/actions/runs/48175793140/artifacts/16224022733)

El procedimiento captura portada, Studio, edición, móvil, escáner y conversiones de Word. No acredita todas las funciones. Consulte [ACCEPTANCE.md](ACCEPTANCE.md) para conocer los límites de validación.
