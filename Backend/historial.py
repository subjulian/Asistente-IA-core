import json
from pathlib import Path
from datetime import datetime

ruta=Path(__file__).parent / "historial.json"
def guardar_historial(resultado):
    if ruta.exists():
        try:
            with ruta.open("r", encoding="utf-8") as f:
                datos = json.load(f)

        except json.JSONDecodeError:
            datos = {"ejecuciones": []}
    else:
        datos = {"ejecuciones": []}
    fecha_actual= datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    tipo="limpieza"
    datos["ejecuciones"].append({
        "fecha":fecha_actual,
        "tipo": tipo,
        "eliminados": resultado["eliminados"],
        "fallidos": resultado["fallidos"],
        "detalles": resultado["detalles"]
    })
    with ruta.open("w", encoding="utf-8") as f:
        json.dump(datos, f, indent=4, ensure_ascii=False)
    return datos
def leer_historial():
    if not ruta.exists():
        return {"ejecuciones": []}
    try:
        with open(ruta, "r", encoding="utf-8") as f:
            datos = json.load(f)
            return datos if isinstance(datos, dict) else {"ejecuciones":[]}
    except json.JSONDecodeError:
        return {"ejecuciones":[]}
# resultado = leer_historial()
# print(resultado)
