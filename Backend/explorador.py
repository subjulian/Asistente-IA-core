from pathlib import Path
from datetime import datetime
def analizar_almacenamiento():
    carpetas = [
        Path(r"C:\SEMANA 1 Y 2 - Fortalecer python")
        # Path(r"C:\Windows\Temp"),
        # Path(r"C:\Users\subju\AppData\Local\Temp"),
        # Path(r"C:\Windows\prefetch"),
    ]
    extensiones={".log", ".txt", ".tmp", ".dat", ".pf", ".db"}
    archivos_encontrados=[]
    total_archivos=0
    espacio_total=0
    fecha_actual=datetime.now()


    try:
        for carpeta in carpetas:
            nombre_carpeta = carpeta.name.lower()
            if nombre_carpeta == "temp":
                origen = "Temporal"
            elif nombre_carpeta == "prefetch":
                origen = "Prefetch"
            else:
                origen = "Temporal"  # Solo para la carpeta de pruebas
            # nombre_carpeta = carpeta.name.lower()
            # if nombre_carpeta == "temp":
            #     origen = "Temporal"
            # elif nombre_carpeta == "prefetch":
            #     origen = "Prefetch"
            if not carpeta.exists():
                continue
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
                                    "Ruta_absoluta": str(elemento.resolve()),
                                    "Espacio":stats.st_size,
                                    "Fecha_modificacion":str(fecha_modificacion.date()),
                                    "Antiguedad_dias":int(diferencia.days),
                                    "Clasificacion":clasificacion,
                                    "Prioridad":prioridad,
                                    "Origen":origen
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
def limpiar_archivos(archivos_seleccionados):
    carpetas_autorizadas = [
        Path(r"C:\SEMANA 1 Y 2 - Fortalecer python").resolve()
        # Path(r"C:\Windows\Temp").resolve(),
        # Path(r"C:\Users\subju\AppData\Local\Temp").resolve()
    ]
    archivos_almacenados=analizar_almacenamiento()
    archivos_recuperados=archivos_almacenados["archivos"]
    for carpeta in carpetas_autorizadas:
        if carpeta.exists():
            print("Carpeta existe")
        else:
            print("Carpeta no existe")
    for archivo in archivos_seleccionados:
        ruta_autorizada = False
        ruta_original = Path(archivo["Ruta_absoluta"])
        if ruta_original.is_symlink():
            print("No se permite eliminar enlaces simbólicos")
            continue

        if not ruta_original.exists():
            print("El archivo ya no existe")
            continue

        if not ruta_original.is_file():
            print("La ruta no corresponde a un archivo")
            continue
        ruta_seleccionada = ruta_original.resolve()
        for carpeta in carpetas_autorizadas:
            if ruta_seleccionada.is_relative_to(carpeta):
                ruta_autorizada = True
                break

        if ruta_autorizada:
            for archivo_recuperado in archivos_recuperados:
                ruta_recuperada = Path(
                    archivo_recuperado["Ruta_absoluta"]
                ).resolve()

                if ruta_recuperada == ruta_seleccionada:
                    if archivo_recuperado["Origen"] == "Temporal":
                        try:
                            ruta_seleccionada.unlink()
                            print("Archivo eliminado correctamente")
                            break
                        except PermissionError:
                            print("Windows no permite eliminar el archivo por falta de permisos.")
                        except OSError:
                            print("ocurre otro error del sistema, por ejemplo, si el archivo está en uso.")

if __name__ == "__main__":
    resultado = analizar_almacenamiento()

    archivos_encontrados = resultado["archivos"]

    archivos = [
        archivo
        for archivo in archivos_encontrados
        if archivo["Extension"].lower() == ".txt" or archivo["Extension"].lower() == ".log"
    ]

    print(f"Archivos encontrados: {len(archivos)}")

    for archivo in archivos:
        print(archivo["Ruta_absoluta"])

    if archivos:
        limpiar_archivos(archivos)
    else:
        print("No se encontraron archivos.")




