import json
from pathlib import Path
from datetime import datetime

ruta=Path(__file__).parent / "historial.json"
def guardar_historial(resultado):
    if ruta.exists():
        with ruta.open("r", encoding="utf-8") as f:
            datos = json.load(f)
    else:
        datos={
            "ejecuciones":[]
        }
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
