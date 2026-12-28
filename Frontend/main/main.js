const { app, BrowserWindow, ipcMain } = require('electron/main');
const path = require('node:path');
const { spawn } = require('node:child_process');

let procesoPython = null;
let contID=0
const solicitudesPendientes = new Map();

const rutaPython = path.join(
    __dirname,
    '..',
    '..',
    'Backend',
    '.venv',
    'Scripts',
    'python.exe'
);

const rutaScript = path.join(
    __dirname,
    '..',
    '..',
    'Backend',
    'main.py'
);
ipcMain.on('minimizar-ventana', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    if (win) {
        win.minimize();
    }
});

ipcMain.on('cerrar-ventana', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    if (win) {
        win.close();
    }
});

ipcMain.on('cambiar-vista', (event, modo) => {
    const win = BrowserWindow.fromWebContents(event.sender);  
    if (!win) return;
    if (modo === 'compacto') {
        win.setSize(380, 520); // Ajusta ancho y alto a tu gusto
    } else if (modo === 'expandido') {
        win.setSize(900, 650); // Ajusta ancho y alto a tu gusto
    }
});

ipcMain.handle('solicitar-python', async (event, solicitud) => {

    const accionesPermitidas = ['saludo','diagnostico','almacenamiento','limpiar','leer_historial'];

    if (
        !solicitud ||
        typeof solicitud !== 'object' ||
        Array.isArray(solicitud) ||
        !accionesPermitidas.includes(solicitud.accion)
    ) {
        throw new Error('Solicitud o acción no permitida');
    }

    const respuesta = await enviarSolicitud({
        accion: solicitud.accion,
        archivos: solicitud.archivos || []
    });

    return respuesta;
});

function iniciarPython() {
    procesoPython = spawn(rutaPython, [rutaScript], {
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true
    });

    // Buffer para acumular las respuestas
    let buffer = Buffer.alloc(0);

    // Recibir y procesar respuestas JSON
    procesoPython.stdout.on('data', (datos) => {

        buffer = Buffer.concat([buffer, datos]);

        let indiceFin;

        while ((indiceFin = buffer.indexOf('\n')) !== -1) {

            const mensajeCrudo = buffer
                .subarray(0, indiceFin)
                .toString('utf8');

            buffer = buffer.subarray(indiceFin + 1);

            if (mensajeCrudo.trim()) {
                try {
                    const respuesta = JSON.parse(mensajeCrudo);

                    console.log('Respuesta procesada:', respuesta);
                    const solicitud=solicitudesPendientes.get(respuesta.id)
                    if(solicitud){
                        solicitudesPendientes.delete(respuesta.id);

                        if(respuesta.estado === 'error'){
                            solicitud.reject(new Error(respuesta.resultado));
                        }
                        else{
                            solicitud.resolve(respuesta);
                        }
                    }
                } catch (error) {
                    console.error('Error al interpretar JSON:', error);
                }
            }
        }
    });

    procesoPython.stderr.on('data', (datos) => {
        console.error('Error de Python:', datos.toString());
    });

    procesoPython.on('error', (error) => {
        console.error('No se pudo iniciar Python:', error);
    });

    procesoPython.on('close', (codigo) => {
        console.log('Proceso Python finalizado. Código:', codigo);
        procesoPython = null;
    });
}

function enviarSolicitud(datos) {
    return new Promise((resolve,reject)=>{
        if (!procesoPython) {
            return reject(new Error('Proceso de Python no disponible'))
        }
        
        const id=++contID;
        solicitudesPendientes.set(id,{resolve,reject});
        const carga = {...datos, id};
        const mensaje = JSON.stringify(carga) + '\n';
    
        procesoPython.stdin.write(mensaje);
    })
}


function createWindow() {
  const win = new BrowserWindow({
    width:900,
    height:650,
    transparent: true,
    frame:false,
    alwaysOnTop:true,
    resizable:false,
    backgroundColor:'#00000000',
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

    win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
    win.webContents.openDevTools();
}

app.whenReady().then(() => {
    iniciarPython();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});



