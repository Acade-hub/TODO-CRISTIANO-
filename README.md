# IA TODO CRISTIANO — versión 2

Esta versión actualiza el diseño para acercarlo a la imagen de referencia y corrige el flujo de búsqueda.

## Publicación
Sube todos los archivos y la carpeta `assets` a la raíz de tu repositorio GitHub. En Settings → Pages selecciona `main` y `/ (root)`.

## Búsqueda
Al pulsar INVESTIGAR TEMA:
- Muestra coincidencias de la biblioteca local cuando existen.
- Genera enlaces directos a Google, Bing, DuckDuckGo, YouTube, Google Books, Internet Archive y buscadores bíblicos.
- No finge haber consultado sitios externos: cada enlace abre la fuente original.

## Límite importante
Sin API, backend o un servicio de búsqueda, una página estática no puede descargar y resumir automáticamente resultados de todos los buscadores y redes sociales. Muchos sitios bloquean la lectura desde otras páginas (CORS, autenticación y condiciones de uso). Por eso esta versión ofrece enlaces de búsqueda directos y contenido local. No incluye IA generativa avanzada; eso requeriría ejecutar un modelo local pesado en un navegador compatible o conectar un servicio de IA.

## Archivos
- `index.html`, `style.css`, `app.js`
- `biblioteca/content.js`
- `assets/portada-neon.png`
