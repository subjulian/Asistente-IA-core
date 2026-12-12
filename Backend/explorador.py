from pathlib import Path
from datetime import datetime
def analizar_almacenamiento():
    carpetas = [
        Path(r"C:\Windows\Temp"),
        Path(r"C:\Users\subju\AppData\Local\Temp"),
        Path(r"C:\Windows\prefetch"),
    ]
    extensiones={".log", ".txt", ".tmp", ".dat", ".pf", ".db"}
    archivos_encontrados=[]
    total_archivos=0
    espacio_total=0
    fecha_actual=datetime.now()

    try:
        for carpeta in carpetas:
            if carpeta.exists():
                    for elemento in carpeta.rglob("*"):
                        try:
                            if elemento.is_file() and elemento.suffix.lower() in extensiones:
                                stats=elemento.stat()
                                conversion=round(stats.st_size/(1024**2),2)
                                fecha_modificacion=datetime.fromtimestamp(stats.st_mtime)
                                diferencia=fecha_actual-fecha_modificacion
                                if(diferencia.days<7):
                                    clasificacion="Reciente"
                                    prioridad="Baja"
                                elif(diferencia.days>=7 and diferencia.days<=30):
                                    clasificacion="Revisar"
                                    if(conversion<10):
                                        prioridad="Baja"
                                    else:
                                        prioridad="Media"
                                else:
                                    clasificacion="Antiguo"
                                    if(conversion<10):
                                        prioridad="Media"
                                    elif(conversion>=10):
                                        prioridad="Alta"
                                archivos={
                                    "Nombre":elemento.name,
                                    "Extension":elemento.suffix,
                                    "Ruta":str(elemento.relative_to(carpeta)),
                                    "Espacio":stats.st_size,
                                    "Fecha_modificacion":str(fecha_modificacion.date()),
                                    "Antiguedad_dias":int(diferencia.days),
                                    "Clasificacion":clasificacion,
                                    "Prioridad":prioridad
                                }
                                archivos_encontrados.append(archivos)
                                espacio_total+=stats.st_size
                                total_archivos+=1
                        except PermissionError:
                            print(f"el archivo {elemento.name} no se puede recorrer")
                        except OSError as e:
                            print(f"Error con el archivo {elemento.name}: {e}")
            else:
                print("ruta no existe")
    except PermissionError:
        print(f"No tienes permisos para abrir la carpeta principal: {carpetas}")
    except OSError as e:
        print(f"No se pudo acceder a la carpeta: {e}")
    total_KB=round(espacio_total/1024,2)
    total_MB= round(espacio_total/(1024**2),2)
    return{
        "total_archivos": total_archivos,
        "espacio_bytes": espacio_total,
        "espacio_kb": total_KB,
        "espacio_mb":total_MB,
        "archivos": archivos_encontrados
    }
if __name__ == "__main__":
    resultado = analizar_almacenamiento()




