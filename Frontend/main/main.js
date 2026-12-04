const { app, BrowserWindow, ipcMain } = require('electron/main');
const path = require('node:path');
const { spawn } = require('node:child_process');
let procesoPython = null;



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
    if (!procesoPython) {
        console.error('El proceso Python no está disponible');
        return;
    }

    const mensaje = JSON.stringify(datos) + '\n';

    procesoPython.stdin.write(mensaje);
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
}



app.whenReady().then(() => {
  iniciarPython();
  enviarSolicitud({
      id: '001',
      accion: 'saludo'
  });
    enviarSolicitud({
      id: '002',
      accion: 'saludo'
  });
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }

});


