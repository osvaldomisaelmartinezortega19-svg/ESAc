"""Prepara los logos de los emprendimientos para el sitio.

Uso:  python herramientas/preparar_imagenes.py [carpeta_con_logos]
Por defecto busca en una carpeta LOGOS-ORIGINALES junto a la carpeta del sitio (así los originales
pesados no se suben al publicar). Cada archivo debe llamarse como el emprendimiento, por ejemplo
"Trazo Studio.png" o "trazo_studio.jpg" (no importan mayúsculas, acentos ni espacios).
Formatos: jpg, png, webp. Necesita Pillow:  pip install pillow
Cada imagen se reduce a 600x400 (pesa unos 30-60 KB), se guarda en assets/productos/ y se
escribe su ruta en el campo "imagen" de emprendimientos.json y en js/respaldo.js."""
import json, re, sys, pathlib, unicodedata
from PIL import Image, ImageOps

raiz = pathlib.Path(__file__).resolve().parent.parent
origen = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else raiz.parent / "LOGOS-ORIGINALES"
destino = raiz / "assets" / "productos"
def slug(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")

if not origen.is_dir(): sys.exit(f"No encuentro la carpeta de logos: {origen}")
destino.mkdir(parents=True, exist_ok=True)
ruta = raiz / "mercado" / "emprendimientos.json"
datos = json.loads(ruta.read_text(encoding="utf-8"))
archivos, ignorados = {}, []
for f in sorted(origen.iterdir()):
    if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"): archivos[slug(f.stem)] = f
    elif f.is_file(): ignorados.append(f.name)

con, sin = 0, []
for p in datos:
    s = slug(p["nombre"]); f = archivos.pop(s, None)
    if not f: sin.append(p["nombre"]); continue
    img = ImageOps.exif_transpose(Image.open(f)).convert("RGBA")
    img.thumbnail((540, 340), Image.LANCZOS)
    lienzo = Image.new("RGB", (600, 400), "white")
    lienzo.paste(img, ((600 - img.width) // 2, (400 - img.height) // 2), img)
    lienzo.save(destino / f"{s}.jpg", "JPEG", quality=82, optimize=True)
    p["imagen"] = f"assets/productos/{s}.jpg"; con += 1
ruta.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")
todo = {"mercado/emprendimientos.json": datos}
for r in ("cineclub/cartelera.json", "enlaces/representantes.json"):
    todo[r] = json.loads((raiz / r).read_text(encoding="utf-8"))
(raiz / "js" / "respaldo.js").write_text("window.RESPALDO = " + json.dumps(todo, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(f"Listo: {con} logos preparados.")
if sin: print(f"Sin logo ({len(sin)}): " + ", ".join(sin[:15]) + (" ..." if len(sin) > 15 else ""))
if archivos: print("Archivos que no coinciden con ningún emprendimiento (revisa el nombre): " + ", ".join(f.name for f in archivos.values()))
if ignorados: print("Formato no admitido (conviértelos a jpg o png): " + ", ".join(ignorados))
