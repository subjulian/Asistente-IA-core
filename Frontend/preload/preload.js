const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendMessage: (channel, data) => {
    const validChannels = ['toMain'];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  onReceive: (channel, callback) => {
    const validChannels = ['fromMain'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },

  cambiarVista: (modo) => {
        const modosPermitidos = ['compacto', 'expandido'];

        if (modosPermitidos.includes(modo)) {
            ipcRenderer.send('cambiar-vista', modo);
        }
  },
  
  minimizarVentana: () => {
        ipcRenderer.send('minimizar-ventana');
  },
  CerrarVentana: () => {
        ipcRenderer.send('cerrar-ventana');
  },
  solicitarPython: (solicitud) => {
    return ipcRenderer.invoke('solicitar-python', solicitud);
  }
  
});
