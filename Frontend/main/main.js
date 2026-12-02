const { app, BrowserWindow, ipcMain } = require('electron/main');
const path = require('node:path');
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
