# PDF360 v0.4.0 — conversión y OCR

Cambios: OCR inicial spa+eng para español, protección contra respuestas de conversiones canceladas que llegan tarde, liberación del worker PDF a DOCX al terminar la llamada de conveniencia. Cancelar descarta resultados y progreso; no garantiza interrupción inmediata del motor. El documento original no se altera.

Pruebas: DOCX ficticio → PDF de una página → DOCX con texto comprobable; registro de orígenes HTTP externos y comprobación de ausencia de peticiones externas de escritura durante ese escenario. Esto no es una auditoría de privacidad: GET también puede transmitir información y se deben analizar otras herramientas. Las pruebas de OCR originales utilizan mocks; no prueban reconocimiento real. OCR sobre escaneos, conversiones Excel y PowerPoint, diseño complejo, firmas y fidelidad visual siguen pendientes. Las capturas 06 y 07 se producirán si las pruebas llegan a esos pasos.

Los cambios no se consideran validados hasta que GitHub Actions termine correctamente.
