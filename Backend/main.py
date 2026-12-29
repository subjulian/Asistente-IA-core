
# import json
import sys
import json
import psutil
import explorador
import historial
def diagnostico(ruta_disco: str = "C:\\") -> dict:
    cpu=psutil.cpu_percent(interval=1.0)
    ram=psutil.virtual_memory().percent
    disco= psutil.disk_usage(ruta_disco).percent
    return{
        "cpu_porcentaje": cpu,
        "ram_porcentaje": ram,
        "disco_porcentaje": disco,
    }

while True:
    linea = sys.stdin.readline()

    if not linea:
        break

    linea = linea.strip()

    if not linea:
        continue

    try:
        datos = json.loads(linea)

        id_peticion = datos.get("id")
        accion = datos.get("accion")

        if accion == "saludo":
            resultado = "Hola desde Python"

        elif accion == "diagnostico":
            resultado = diagnostico()
            historial.guardar_historial(resultado,"diagnostico")

        elif accion == "almacenamiento":
            resultado = explorador.analizar_almacenamiento()
            historial.guardar_historial(resultado,"almacenamiento")
        elif accion=="limpiar":
            archivos=datos.get("archivos",[])
            resultado= explorador.limpiar_archivos(archivos)
            historial.guardar_historial(resultado, "limpieza")
        elif accion=="leer_historial":
            resultado=historial.leer_historial()
        else:
            resultado = None

        respuesta = {
            "id": id_peticion,
            "estado": "correcto",
            "resultado": resultado
        }

    except Exception as error:
        respuesta = {
            "id": datos.get("id") if "datos" in locals() else None,
            "estado": "error",
            "resultado": str(error)
        }

    print(json.dumps(respuesta), flush=True)

        # sys.stdout.write(json.dumps(respuesta_error, ensure_ascii=False) + "\n")
        # sys.stdout.flush()
