// Seleccionamos todas las opciones dentro del contenedor .opciones
console.log('Renderer iniciado correctamente');
const opcionesMenu = document.querySelectorAll('.opciones > div');
//OPCIONES Vistas
const vistaOpciones= document.querySelectorAll('[class^="vista_"]');
//Opciones Menu
const MenuItems= document.querySelectorAll('.menu_item');
const resultadoPython = document.querySelector('#resultadoPython');
const totalArchivos = document.querySelector('#totalArchivos');
const espacioAnalizado = document.querySelector('#espacioAnalizado');
// const listaArchivos=document.querySelector('#listaArchivos')
// =================================
// CAMBIO DE MODO
// =================================
const compacto = document.querySelector('.container');
const expandido = document.querySelector('.container_expanded');

const btnExpandir = document.querySelector('#btnExpandir');
const btnCompacto = document.querySelector('#btnCompacto');
const btnMinimizar = document.querySelector('#btnMinimizar');
const btnCerrar = document.querySelector('#btnCerrar');
const btnAnalizar = document.querySelector('#btnAnalizar');
const btnAlmacenamiento=document.querySelector("#btnAnalizarAlmacenamiento");
// Cambiar de compacto a expandido
btnExpandir.addEventListener('click', () => {
    compacto.classList.add('oculto');
    expandido.classList.remove('oculto');

    window.electronAPI.cambiarVista('expandido');
});

// Cambiar de expandido a compacto
btnCompacto.addEventListener('click', () => {
    expandido.classList.add('oculto');
    compacto.classList.remove('oculto');

    window.electronAPI.cambiarVista('compacto');
});

btnMinimizar.addEventListener('click', () => {
    window.electronAPI.minimizarVentana();
});
btnCerrar.addEventListener('click', () => {
    window.electronAPI.CerrarVentana();
});
btnAnalizar.addEventListener('click', () => {
    probarPython();
});
btnAlmacenamiento.addEventListener('click', () => {
    analizarAlmacenamiento();
});

MenuItems.forEach(vista => {
    vista.addEventListener('click', () => {
        const vistas = vista.dataset.vista;

        const vistaSeleccionada = document.querySelector(`.vista_${vistas}`);

        // Ocultar todas las vistas
        vistaOpciones.forEach(section => {
            section.style.display = "none";
        });

        // Mostrar la vista seleccionada
        vistaSeleccionada.style.display = "grid";
    });
    opcionesMenu.forEach(opcion => {
        opcion.addEventListener('click', () => {
            // 1. Le quitamos la clase 'activo' a TODAS las opciones
            opcionesMenu.forEach(item => item.classList.remove('activo'));
            // 2. Se la agregamos únicamente a la opción que recibió el clic
            opcion.classList.add('activo');
        });
    });
});

function mostrarArchivos(archivos) {
    const lista = document.querySelector('#listaArchivos');
    lista.innerHTML='';
    archivos.sort((a, b) => b.Espacio - a.Espacio);
    archivos.forEach(archivo => {
        const fila=document.createElement("div");
        fila.classList.add('tarjeta_archivo')
        const encabezado = document.createElement("div");
        encabezado.classList.add("encabezado_archivo");
        const detalles = document.createElement("div");
        detalles.classList.add("detalles_archivo");
        const separador = document.createElement("hr");
        const texto=document.createElement("p");
        texto.textContent=archivo.Nombre;
        // Aquí vas a crear el elemento HTML
        const extension=document.createElement("span");
        extension.textContent=archivo.Extension;

        const carpeta=document.createElement("p");
        carpeta.textContent=archivo.Ruta;
        carpeta.classList.add("carpeta_color");
        
        const espacio=document.createElement("p");
        espacio.textContent = `${(archivo.Espacio / 1024).toFixed(2)} KB`;
        if(archivo.Espacio/(1024*1024)>=1){
            espacio.textContent=`${(archivo.Espacio/(1024*1024)).toFixed(2)}MB`;
        }
        espacio.classList.add("espacio_color");
        // Elementos del encabezado
        encabezado.appendChild(texto);
        encabezado.appendChild(extension);

        // Elementos de los detalles
        detalles.appendChild(carpeta);
        detalles.appendChild(espacio);

        // Contenedores dentro de la tarjeta
        fila.appendChild(encabezado);
        fila.appendChild(separador);
        fila.appendChild(detalles);

        // Tarjeta dentro de la lista
        lista.appendChild(fila);

    });
    

}


function actualizarDiagnostico(resultado) {

    // Porcentajes del modo compacto
    document.querySelector('.pp_cpu').textContent =
        `${resultado.cpu_porcentaje}%`;

    document.querySelector('.pp_RAM').textContent =
        `${resultado.ram_porcentaje}%`;

    document.querySelector('.pp_Disc').textContent =
        `${resultado.disco_porcentaje}%`;

    // Barras de progreso del modo compacto
    document.querySelector('.barra-relleno_cpu')
        .style.setProperty('--progreso', `${resultado.cpu_porcentaje}%`);

    document.querySelector('.barra-relleno_ram')
        .style.setProperty('--progreso', `${resultado.ram_porcentaje}%`);

    document.querySelector('.barra-relleno_disco')
        .style.setProperty('--progreso', `${resultado.disco_porcentaje}%`);

    // Porcentajes del panel expandido
    document.querySelector('.por_Cpu').textContent =
        `${resultado.cpu_porcentaje}%`;

    document.querySelector('.por_ram').textContent =
        `${resultado.ram_porcentaje}%`;

    document.querySelector('.por_disco').textContent =
        `${resultado.disco_porcentaje}%`;
}

async function analizarAlmacenamiento() {
    try {
        const respuesta = await window.electronAPI.solicitarPython({
            accion: 'almacenamiento'
        });

        console.log('Resultado del almacenamiento:', respuesta);
        if (respuesta.estado !== 'correcto') {
            throw new Error(respuesta.resultado);
        }
        const resultado = respuesta.resultado;
        totalArchivos.textContent = resultado.total_archivos;
        espacioAnalizado.textContent = `${resultado.espacio_mb} MB`;
        mostrarArchivos(resultado.archivos);

    } catch (error) {
        console.error('Error al analizar almacenamiento:', error);
    }
}

async function probarPython() {
    try {
        const respuesta = await window.electronAPI.solicitarPython({
            accion: 'diagnostico'
        });
        actualizarDiagnostico(respuesta.resultado);

        console.log('Respuesta desde Python:', respuesta);

    } catch (error) {
        console.error('Error al comunicarse con Python:', error);
    }
}

