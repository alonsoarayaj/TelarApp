# Telar

Editor visual de historias interactivas. Se abre con doble clic en `index.html` (no necesita servidor).

## Estructura
- `index.html` — la página de la aplicación.
- `css/` — estilos: `base`, `editor`, `player`, `dialogos`, `estilo-y-medios` (se cargan en ese orden).
- `js/` — código en scripts normales que comparten el mismo espacio global. Se cargan en el orden de `index.html`:
  `nucleo` (constantes y ayudas) · `datos` (modelo, guardado) · `media` (IndexedDB, imagen/video/música) ·
  `panel-contenido` (bloques de contenido y módulo de música) · `historial` (deshacer) · `geometria` ·
  `mapa` · `panel` · `estilo` (estilo y transiciones) · `player` (vista Jugar) · `exportar` (HTML jugable y .json) ·
  `archivo` (diálogo Guardar y abrir) · `barra` (barra superior) · `tema` (claro/oscuro) · `main` (arranque).

## Notas
- La historia que se exporta sigue siendo **un solo .html** con todo integrado; su plantilla vive dentro de `js/exportar.js`.
- Las fuentes se cargan desde Google Fonts (requiere internet; sin conexión se usan las fuentes del sistema).
