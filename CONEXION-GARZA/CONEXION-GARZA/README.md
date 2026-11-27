# Conexión Garza

Sitio web estático de la comunidad estudiantil: **Mercado de emprendimientos** (por licenciatura), **Cineclub** y **Enlaces** (representantes de la Sociedad de alumnos). No necesita servidor ni base de datos: todo el contenido sale de archivos `.json`.

## Estructura

```
index.html              Portada (el paisaje cambia según la hora)
mercado/                mercado.html + emprendimientos.json
cineclub/               cineclub.html + cartelera.json
enlaces/                enlaces.html + representantes.json
css/estilos.css         Estilos de todo el sitio
js/app.js               Genera menú, tarjetas y animaciones a partir de los JSON
js/respaldo.js          Copia de los datos para abrir el sitio con doble clic
assets/                 Imágenes (productos, películas, logos)
herramientas/           Excel de registro y scripts para actualizar datos e imágenes
404.html                Página para enlaces inexistentes
```

## Verlo en tu computadora

Con doble clic en `index.html` funciona (lee `js/respaldo.js`). Para ver los cambios hechos en los `.json`, usa un servidor local: la extensión **Live Server** de VS Code, o `python -m http.server` dentro de la carpeta.

## Actualizar los datos cada mes

1. **Emprendimientos:** los emprendedores llenan `herramientas/Registro_Emprendimientos.xlsx`. Junta los archivos en uno y ejecuta
   `python herramientas/csv_a_json.py Registro_Emprendimientos.xlsx` (requiere `pip install openpyxl`).
2. **Logos:** guarda los originales en una carpeta `LOGOS-ORIGINALES` junto a esta carpeta (no dentro), con el nombre del emprendimiento (`Trazo Studio.png`) y ejecuta
   `python herramientas/preparar_imagenes.py` (requiere `pip install pillow`).
3. **Cineclub y representantes:** edita `cineclub/cartelera.json` y `enlaces/representantes.json`.
4. Sube los cambios a GitHub; Render publica la nueva versión solo.

> Los datos que trae el proyecto (100 emprendimientos, películas y representantes) son **de ejemplo**. Reemplázalos antes de compartir el sitio.

## Publicar: GitHub y Render

1. Sube esta carpeta a un repositorio de GitHub (`index.html` debe quedar en la raíz del repositorio).
2. En [render.com](https://render.com): **New +  →  Static Site**, conecta tu cuenta de GitHub y elige el repositorio.
3. Rama: `main`. **Build Command:** déjalo en blanco. **Publish Directory:** `.` (un punto).
4. **Create Static Site.** Cada vez que subas cambios a GitHub, Render vuelve a publicar.

## Privacidad

Los teléfonos, correos y redes que aparecen en los `.json` se muestran públicamente en el sitio. Publica solo los datos que cada persona haya autorizado.
