"""Convierte el registro de emprendimientos (Excel .xlsx o CSV) en emprendimientos.json
y actualiza js/respaldo.js. Uso:  python csv_a_json.py Registro_Emprendimientos.xlsx
Para .xlsx necesitas openpyxl (pip install openpyxl). Se omiten filas vacías y la fila de ejemplo."""
import csv, json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
LIC = {"Derecho", "Diseño gráfico", "Psicología", "Creación de empresas"}
PREF = [("nombre del archivo", "imagen"), ("nombre", "nombre"), ("licenciatura", "licenciatura"), ("tipo", "categoria"), ("¿qué ofreces", "producto"), ("qué ofreces", "producto"), ("que ofreces", "producto"), ("descrip", "descripcion"), ("precio", "precio"), ("whatsapp", "whatsapp"), ("instagram", "instagram"), ("correo", "correo"), ("sitio", "contacto"), ("imagen", "imagen"), ("publicar", "activo"), ("activo", "activo"), ("categoria", "categoria"), ("producto", "producto"), ("contacto", "contacto")]
def clave(h):
    h = h.strip().lower()
    return next((k for p, k in PREF if h.startswith(p)), h)
def leer(ruta):
    if ruta.lower().endswith(".xlsx"):
        from openpyxl import load_workbook
        filas = list(load_workbook(ruta, data_only=True)["Emprendimientos"].iter_rows(values_only=True))
        cab = [clave(str(c or "")) for c in filas[0]]
        for f in filas[1:]: yield {k: ("" if v is None else str(v).strip()) for k, v in zip(cab, f)}
    else:
        with open(ruta, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f): yield {clave(k): (v or "").strip() for k, v in r.items()}
filas = []
for i, r in enumerate(leer(sys.argv[1]), 2):
    if not r.get("nombre") or r["nombre"].lower().startswith("(ejemplo"): continue
    if r.get("licenciatura") not in LIC: print(f"Aviso fila {i}: licenciatura '{r.get('licenciatura')}' no es una de las 4 principales")
    r["id"] = len(filas) + 1
    r["activo"] = r.get("activo", "").lower() not in ("no", "false", "0")
    filas.append(r)
(raiz / "mercado" / "emprendimientos.json").write_text(json.dumps(filas, ensure_ascii=False, indent=2), encoding="utf-8")
datos = {"mercado/emprendimientos.json": filas}
for ruta in ("cineclub/cartelera.json", "enlaces/representantes.json"):
    datos[ruta] = json.loads((raiz / ruta).read_text(encoding="utf-8"))
(raiz / "js" / "respaldo.js").write_text("window.RESPALDO = " + json.dumps(datos, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(f"Listo: {len(filas)} emprendimientos")
