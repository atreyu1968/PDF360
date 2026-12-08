# PDF360 Studio v0.3.0 preliminar

Se conserva el editor y sus procesadores originales. Se incorpora una primera traducción de los controles principales, la caja de herramientas y parámetros habituales, además de iniciar la barra lateral plegada en pantallas estrechas. No es una traducción integral: existen mensajes y herramientas avanzadas sin revisar.

La prueba de navegador genera un PDF ficticio de dos páginas, lo abre mediante Studio, espera su representación PDF.js, descarga una copia y vuelve a comprobar el número de páginas. También prueba la búsqueda y el ancho de la portada móvil. El workflow ejecuta las pruebas originales de unión y división y recoge capturas como artefacto de GitHub Actions. No se deben afirmar resultados positivos hasta que termine el workflow de esta revisión. La exportación probada no implica edición avanzada, firma o conversiones verificadas.

## v0.3.1: conservación de revisiones

Se registra la última revisión cuya descarga se ha iniciado correctamente, independiente del historial de deshacer y rehacer. Se avisa al cerrar una pestaña de documento modificada o abandonar Studio con cambios pendientes. El navegador puede limitar los avisos al salir; iniciar una descarga no garantiza que el usuario haya conservado el archivo. Los ZIP numeran las entradas para evitar sobrescrituras cuando dos documentos tienen el mismo nombre. Las pruebas nuevas verifican los ángulos de las páginas exportadas antes y después de deshacer y rehacer. Resultados pendientes de CI.
