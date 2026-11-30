// Seleccionamos todas las opciones dentro del contenedor .opciones
const opcionesMenu = document.querySelectorAll('.opciones > div');
//OPCIONES Vistas
const vistaOpciones= document.querySelectorAll('[class^="vista_"]');
//Opciones Menu
const MenuItems= document.querySelectorAll('.menu_item');
//recuperar data vista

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
