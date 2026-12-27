from pathlib import Path
from datetime import datetime
from historial import guardar_historial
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
            nombre_carpeta = carpeta.name.lower()
            if nombre_carpeta == "temp":
                origen = "Temporal"
            elif nombre_carpeta == "prefetch":
                origen = "Prefetch"
            else:
                continue 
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
        Path(r"C:\Windows\Temp"),
        Path(r"C:\Users\subju\AppData\Local\Temp")
    ]

    resultados = {
        "eliminados": 0,
        "fallidos": 0,
        "detalles": []
    }

    archivos_almacenados = analizar_almacenamiento()
    archivos_recuperados = archivos_almacenados["archivos"]

    for archivo in archivos_seleccionados:
        ruta_autorizada = False
        ruta_original = Path(archivo["Ruta_absoluta"])

        if ruta_original.is_symlink():
            resultados["fallidos"] += 1
            detalle = {
                "nombre": archivo["Nombre"],
                "ruta_absoluta": str(ruta_original),
                "estado": "Es un enlace simbolico"
            }
            resultados["detalles"].append(detalle)
            continue

        if not ruta_original.exists():
            resultados["fallidos"] += 1
            detalle = {
                "nombre": archivo["Nombre"],
                "ruta_absoluta": str(ruta_original),
                "estado": "No existe"
            }
            resultados["detalles"].append(detalle)
            continue

        if not ruta_original.is_file():
            resultados["fallidos"] += 1
            detalle = {
                "nombre": archivo["Nombre"],
                "ruta_absoluta": str(ruta_original),
                "estado": "No es un archivo"
            }
            resultados["detalles"].append(detalle)
            continue

        ruta_seleccionada = ruta_original.resolve()

        for carpeta in carpetas_autorizadas:
            carpeta_resuelta = carpeta.resolve()

            if ruta_seleccionada.is_relative_to(carpeta_resuelta):
                ruta_autorizada = True
                break

        if not ruta_autorizada:
            resultados["fallidos"] += 1
            detalle = {
                "nombre": archivo["Nombre"],
                "ruta_absoluta": str(ruta_original),
                "estado": "No autorizado"
            }
            resultados["detalles"].append(detalle)
            continue

        archivo_validado = False

        for archivo_recuperado in archivos_recuperados:
            ruta_recuperada = Path(
                archivo_recuperado["Ruta_absoluta"]
            )

            if ruta_recuperada.resolve() == ruta_seleccionada:
                archivo_validado = True

                if archivo_recuperado["Origen"] != "Temporal":
                    resultados["fallidos"] += 1
                    detalle = {
                        "nombre": archivo_recuperado["Nombre"],
                        "ruta_absoluta": str(ruta_recuperada),
                        "estado": "Origen no permitido"
                    }
                    resultados["detalles"].append(detalle)
                    break

                if ruta_recuperada.is_symlink():
                    resultados["fallidos"] += 1
                    detalle = {
                        "nombre": archivo_recuperado["Nombre"],
                        "ruta_absoluta": str(ruta_recuperada),
                        "estado": "Es un enlace simbolico"
                    }
                    resultados["detalles"].append(detalle)
                    break

                ruta_segura = ruta_recuperada.resolve()

                if not ruta_segura.exists() or not ruta_segura.is_file():
                    resultados["fallidos"] += 1
                    detalle = {
                        "nombre": archivo_recuperado["Nombre"],
                        "ruta_absoluta": str(ruta_recuperada),
                        "estado": "Archivo no disponible"
                    }
                    resultados["detalles"].append(detalle)
                    break

                try:
                    ruta_segura.unlink()

                    resultados["eliminados"] += 1

                    detalle = {
                        "nombre": archivo_recuperado["Nombre"],
                        "ruta_absoluta": str(ruta_recuperada),
                        "estado": "Eliminado"
                    }
                    resultados["detalles"].append(detalle)
                    break

                except PermissionError:
                    resultados["fallidos"] += 1
                    detalle = {
                        "nombre": archivo_recuperado["Nombre"],
                        "ruta_absoluta": str(ruta_recuperada),
                        "estado": "Sin permisos"
                    }
                    resultados["detalles"].append(detalle)

                except OSError as error:
                    resultados["fallidos"] += 1
                    detalle = {
                        "nombre": archivo_recuperado["Nombre"],
                        "ruta_absoluta": str(ruta_recuperada),
                        "estado": f"Error del sistema: {error}"
                    }
                    resultados["detalles"].append(detalle)

        if not archivo_validado:
            resultados["fallidos"] += 1
            detalle = {
                "nombre": archivo["Nombre"],
                "ruta_absoluta": str(ruta_original),
                "estado": "No aparece en el analisis actualizado"
            }
            resultados["detalles"].append(detalle)
    resultado={
        "eliminados":resultados["eliminados"],
        "fallidos":resultados["fallidos"],
        "detalles":resultados["detalles"]
    }
    guardar_historial(resultado)
    return resultados

if __name__ == "__main__":
    resultado = analizar_almacenamiento()
    print(resultado)
    # resultado = analizar_almacenamiento()

    # archivos_encontrados = resultado["archivos"]

    # archivos = [
    #     archivo
    #     for archivo in archivos_encontrados
    #     if archivo["Extension"].lower() == ".txt" or archivo["Extension"].lower() == ".log"
    # ]

    # print(f"Archivos encontrados: {len(archivos)}")

    # for archivo in archivos:
    #     print(archivo["Ruta_absoluta"])

    # if archivos:
    #     resultado_limpieza = limpiar_archivos(archivos)
    #     print(resultado_limpieza)
    # else:
    #     print("No se encontraron archivos.")




