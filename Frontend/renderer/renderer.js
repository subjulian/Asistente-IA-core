// Seleccionamos todas las opciones dentro del contenedor .opciones
console.log('Renderer iniciado correctamente');
const opcionesMenu = document.querySelectorAll('.opciones > div');
//OPCIONES Vistas
const vistaOpciones= document.querySelectorAll('[class^="vista_"]');
//Opciones Menu
const MenuItems= document.querySelectorAll('.menu_item');
const resultadoPython = document.querySelector('#resultadoPython');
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

async function probarPython() {
    try {
        resultadoPython.textContent = 'Procesando solicitud...';

        const respuesta = await window.electronAPI.solicitarPython({
            accion: 'saludo'
        });

        resultadoPython.textContent = respuesta.resultado;

    } catch (error) {
        console.error('Error al comunicarse con Python:', error);
        resultadoPython.textContent = 'No se pudo completar la solicitud.';
    }
}

