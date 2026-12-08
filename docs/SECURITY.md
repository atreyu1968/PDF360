# PDF360 Secure — v0.5.0 preliminar

Se distingue la firma visible de la firma criptográfica con certificado. El motor local admite PKCS12/PFX y PEM según sus capacidades originales. El modo remoto requiere conexión al proveedor elegido.

La comprobación de confianza previa del motor permitía coincidencias por nombre de emisor o número de serie. PDF360 adopta una política conservadora: el certificado suministrado debe coincidir exactamente con el certificado firmante y no estar fuera de su vigencia actual. Esto NO es una validación de cadena de confianza, revocación (OCSP/CRL), sello de tiempo, PAdES o cualificación. La fecha declarada de firma no equivale a un sello de tiempo fiable. Se valida también la correspondencia del hueco excluido por ByteRange con los bytes de firma; se rechazan formatos no compatibles. La extracción original sigue siendo limitada y requiere auditoría especializada.

Pruebas añadidas a CI: certificados sintéticos y contraseña incorrecta, firma local, alteración posterior, coincidencia exacta y colisión de número de serie; pruebas originales de firma remota simulada, protección de anotaciones y redacción. No utilizar certificados personales ni documentos confidenciales durante estas pruebas. Un rectángulo negro o una anotación no garantizan la eliminación irreversible de información. Debe comprobarse texto, imágenes, metadatos, objetos y revisiones anteriores de un documento redactado.

Pendientes: revisión de extracción de firmas múltiples, cobertura de algoritmos y formatos, cifrado, prueba de redacción irreversible, auditoría de red/almacenamiento y pruebas reales con proveedores de confianza. No se certifica conformidad normativa ni validez jurídica. Todos los cambios están pendientes de compilación y pruebas de esta revisión.
