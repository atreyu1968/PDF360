# Pruebas de PDF360 v0.2.0

La portada en español incorpora un escritorio compacto, búsqueda insensible a tildes y filtros, con el catálogo original. Los demás idiomas conservan la portada original. El manifiesto de instalación se ha adaptado parcialmente, sin prometer funcionamiento offline.

## Comprobación HTTP

Tras construir y arrancar la imagen, ejecutar:

```sh
sh scripts/smoke.sh http://127.0.0.1:8080
```

Comprueba rutas, marca, cabeceras y acceso al código fuente. No comprueba el procesamiento real de PDF ni sustituye pruebas de navegador. Probar con PDF ficticios, verificar uniones y divisiones, navegación móvil, descarga y tráfico de red. La compilación completa continúa pendiente de ejecución.
