
import json
import sys

while True:
    linea = sys.stdin.readline()

    # Cierre automático si se corta el canal de entrada (EOF)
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
            respuesta = {
                "id": id_peticion,
                "estado": "correcto",
                "resultado": "Hola desde Python"
            }

        elif accion == "salir":
            respuesta = {
                "id": id_peticion,
                "estado": "cerrado",
                "resultado": "Proceso finalizado"
            }

        else:
            respuesta = {
                "id": id_peticion,
                "estado": "error",
                "resultado": f"Acción desconocida: {accion}"
            }

        # Enviar una única respuesta por solicitud
        sys.stdout.write(json.dumps(respuesta, ensure_ascii=False) + "\n")
        sys.stdout.flush()

        # Terminar después de enviar la respuesta
        if accion == "salir":
            break

    except json.JSONDecodeError as error:
        respuesta_error = {
            "id": None,
            "estado": "error",
            "resultado": f"JSON inválido: {error.msg}"
        }

        sys.stdout.write(json.dumps(respuesta_error, ensure_ascii=False) + "\n")
        sys.stdout.flush()
