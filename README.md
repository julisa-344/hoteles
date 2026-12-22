# Bisnes Hotel · sitio web

Sitio de la vertical de hoteles de Bisnes (Yarkan SAC), con dominio propio. Prototipo en [Eleventy](https://www.11ty.dev/), derivado del sitio principal (`../Bisnes`). El entregable final será un tema Twig para el CMS de Bisnes.

## Comandos

```bash
npm install      # una sola vez
npm run dev      # servidor local en http://localhost:8766
npm run build    # genera dist/ (HTML limpio, sitemap.xml y robots.txt)
```

## Variables de entorno

| Variable | Uso | Valor por defecto |
| --- | --- | --- |
| `SITE_URL` | Dominio de este sitio (canónicas y sitemap) | `http://localhost:8766` |
| `MAIN_URL` | Dominio del sitio principal de Bisnes (enlaces de la familia) | `https://bisnes.pe` |
| `LOGIN_URL` | Inicio de sesión de la aplicación | `https://bisnes.pe/login/` |

## Estructura

```
src/
  _data/          site.js (dominio, logo, fuentes), navigation.js (menú, pie y familia), organization.js
  _includes/
    layouts/      base.njk · bare.njk
    partials/     head, header (con lockup "bisnes hotel"), footer (dos niveles), sprite, scripts
  pages/          index.njk (inicio) · solicitar-demo.njk
  assets/css/
    tokens.css, site/, linea/     sistema compartido con el sitio principal
    vertical/hotel.css            tema de la vertical (carga al final)
```

## Sistema compartido

`tokens.css`, `site/` y `linea/` son copia del sitio principal. Para que un cambio en la marca llegue a todas las webs hay que replicarlo en cada repo hasta que se extraiga un paquete común. Lo propio de hoteles vive solo en `vertical/hotel.css` y en las páginas.

Colores de vertical y reglas de uso: `docs/colores-de-vertical.md`.
