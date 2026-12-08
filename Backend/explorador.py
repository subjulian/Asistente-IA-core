from pathlib import Path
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

    try:
        for carpeta in carpetas:
            if carpeta.exists():
                    for elemento in carpeta.rglob("*"):
                        try:
                            if elemento.is_file() and elemento.suffix.lower() in extensiones:
                                stats=elemento.stat()
                                archivos={
                                    "Nombre":elemento.name,
                                    "Extension":elemento.suffix,
                                    "Ruta":str(elemento.relative_to(carpeta)),
                                    "Espacio":stats.st_size
                                }
                                archivos_encontrados.append(archivos)
                                espacio_total+=stats.st_size
                                total_archivos+=1
                            # elif elemento.is_dir():
                            #     stats=elemento.stat()
                            #     print(
                            #         f"Carpeta: {elemento.name}\n"
                            #         f"Tipo: Directorio\n"
                            #         f"ruta: {elemento.relative_to(carpeta)}\n"
                            #         f"{'-' * 30}"
                            #     )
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

    print("Total archivos:", resultado["total_archivos"])
    print("Espacio en bytes:", resultado["espacio_bytes"])
    print("Espacio en KB:", resultado["espacio_kb"])
    print("Espacio en MB:", resultado["espacio_mb"])





# print(f"Total archivos ({len(archivos_encontrados)}):\n" + "\n".join(str(a) for a in archivos_encontrados))
# print(f"total espacio: {espacio_total} Bytes" )
# print(f"total espacio: {total_KB} KB")
# print(f"total espacio: {total_MB} MB")
