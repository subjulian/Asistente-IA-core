// Seleccionamos todas las opciones dentro del contenedor .opciones
console.log('Renderer iniciado correctamente');
const opcionesMenu = document.querySelectorAll('.opciones > div');
//OPCIONES Vistas
const vistaOpciones= document.querySelectorAll('[class^="vista_"]');
//Opciones Menu
const MenuItems= document.querySelectorAll('.menu_item');
const resultadoPython = document.querySelector('#resultadoPython');
const totalArchivos = document.querySelector('#totalArchivos');
// Elementos del reporte de limpieza
const reporteLimpieza = document.querySelector('#reporteLimpieza');
const totalEliminados = document.querySelector('#totalEliminados');
const totalFallidos = document.querySelector('#totalFallidos');
const listaResultadosLimpieza = document.querySelector('#listaResultadosLimpieza');
const detallesVacio = document.querySelector('.detalles_vacio');
const detallesContenido = document.querySelector('#detallesContenido');
const detalleNombre = document.querySelector('#detalleNombre');
const detalleExtension = document.querySelector('#detalleExtension');
const detalleEspacio = document.querySelector('#detalleEspacio');
const detalleTipo = document.querySelector('#detalleTipo');
const detalleRuta = document.querySelector('#detalleRuta');
const espacioAnalizado = document.querySelector('#espacioAnalizado');
const filtroTodos = document.querySelector('#filtroTodos');
const filtro1MB = document.querySelector('#filtro1MB');
const filtro10MB = document.querySelector('#filtro10MB');
const filtro100MB = document.querySelector('#filtro100MB');
// const listaArchivos=document.querySelector('#listaArchivos')
// =================================
// CAMBIO DE MODO
// =================================
const compacto = document.querySelector('.container');
const expandido = document.querySelector('.container_expanded');
let archivosAlmacenamiento = null;
let archivoSeleccionado = null;
let prioridadActual = 'Todas';
let archivosSeleccionados = new Set();
let filtroActual = 0;
let archivosVisibles = [];
const btnExpandir = document.querySelector('#btnExpandir');
const btnCompacto = document.querySelector('#btnCompacto');
const btnMinimizar = document.querySelector('#btnMinimizar');
const btnCerrar = document.querySelector('#btnCerrar');
const btnAnalizar = document.querySelector('#btnAnalizar');
const btnAlmacenamiento=document.querySelector("#btnAnalizarAlmacenamiento");
const buscarArchivos = document.querySelector('#buscarArchivos');
const botonesFiltro = document.querySelectorAll('.filtros_tamaño button');
const btnPrioridadTodas=document.querySelector('#prioridadTodas');
const btnPrioridadBaja=document.querySelector('#prioridadBaja');
const btnPrioridadMedia=document.querySelector('#prioridadMedia');
const btnPrioridadAlta=document.querySelector('#prioridadAlta');
const botonesPrioridad = document.querySelectorAll('.filtros_prioridad button');
const cantidadSeleccionados = document.querySelector('#cantidadSeleccionados');
const espacioSeleccionado = document.querySelector('#espacioSeleccionado');
const limpiarSeleccion = document.querySelector('#limpiarSeleccion');
const btnseleccionarTodos=document.querySelector('#seleccionarTodos');
const btnDesmarcarTodos = document.querySelector('#btnDesmarcarTodos');
const btnLimpiarArchivos = document.querySelector('#btnLimpiarArchivos');



function seleccionarFiltro(valor, boton) {
    filtroActual = valor;

    botonesFiltro.forEach(item => {
        item.classList.remove('filtro_activo');
    });

    boton.classList.add('filtro_activo');

    aplicarFiltros();
}

function seleccionarPrioridad(valor,boton){
    prioridadActual=valor;
    botonesPrioridad.forEach(item => {
        item.classList.remove('filtro_activo');
    });

    boton.classList.add('filtro_activo');

    aplicarFiltros();
}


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
    reporteLimpieza.hidden=true
    listaResultadosLimpieza.innerHTML=''
});
buscarArchivos.addEventListener('input', () => {
    aplicarFiltros();
});

filtroTodos.addEventListener('click', () => {
    seleccionarFiltro(0, filtroTodos);
});

filtro1MB.addEventListener('click', () => {
    seleccionarFiltro(1, filtro1MB);
});

filtro10MB.addEventListener('click', () => {
    seleccionarFiltro(10, filtro10MB);
});

filtro100MB.addEventListener('click', () => {
    seleccionarFiltro(100, filtro100MB);
});

//Filtros por prioridad
btnPrioridadTodas.addEventListener('click', () => {
    seleccionarPrioridad('Todas', btnPrioridadTodas);
});

btnPrioridadBaja.addEventListener('click', () => {
    seleccionarPrioridad('Baja', btnPrioridadBaja);
});

btnPrioridadMedia.addEventListener('click', () => {
    seleccionarPrioridad('Media', btnPrioridadMedia);
});

btnPrioridadAlta.addEventListener('click', () => {
    seleccionarPrioridad('Alta', btnPrioridadAlta);
});
btnLimpiarArchivos.addEventListener('click', limpiarArchivos);
limpiarSeleccion.addEventListener('click',limpiarArchivosSeleccionados);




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
        if (vistas === 'historial') {
            cargarHistorial();
        }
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
        fila.classList.add('tarjeta_archivo');
        if (archivosSeleccionados.has(archivo)) {
            fila.classList.add('archivo_seleccionado');
        }
        fila.addEventListener('click', () => {
            if (archivosSeleccionados.has(archivo)) {
                archivosSeleccionados.delete(archivo);
                fila.classList.remove('archivo_seleccionado');
            } else {
                if(archivo.Origen==="Temporal"){
                    archivosSeleccionados.add(archivo);
                    fila.classList.add('archivo_seleccionado');
                }
            }
            const cantidad = archivosSeleccionados.size;

            const totalByte = [...archivosSeleccionados].reduce((acumulador, archivo) => {
                return acumulador + archivo.Espacio;
            }, 0);

            const totalMB = (totalByte / (1024 * 1024)).toFixed(2);
            cantidadSeleccionados.textContent = cantidad;
            espacioSeleccionado.textContent = `${totalMB} MB`;
            archivoSeleccionado = archivo;
            detallesVacio.style.display = 'none';
            detallesContenido.style.display = 'flex';
            detalleNombre.textContent = archivo.Nombre;
            detalleExtension.textContent = archivo.Extension;
            detalleEspacio.textContent = `${(archivo.Espacio / 1024).toFixed(2)} KB`;
            detalleTipo.textContent = archivo.Extension;
            detalleRuta.textContent = archivo.Ruta;
        });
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

        const contenedorEstados = document.createElement("div");
        contenedorEstados.classList.add("contenedor_estados");

        const clasificacion=document.createElement("p");
        clasificacion.textContent=archivo.Clasificacion;
        clasificacion.classList.add("badge_clasificacion");
        clasificacion.dataset.nivel = archivo.Clasificacion;

        const prioridad=document.createElement("p");
        prioridad.textContent=archivo.Prioridad;
        prioridad.classList.add("badge_prioridad");
        prioridad.dataset.nivel = archivo.Prioridad;
        
        const espacio=document.createElement("p");
        espacio.textContent = `${(archivo.Espacio / 1024).toFixed(2)} KB`;
        if(archivo.Espacio/(1024*1024)>=1){
            espacio.textContent=`${(archivo.Espacio/(1024*1024)).toFixed(2)}MB`;
        }
        const origen = document.createElement("p");
        origen.classList.add("badge_origen")
        origen.textContent = archivo.Origen;
        origen.dataset.origen = archivo.Origen;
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
        fila.appendChild(contenedorEstados);
        //contenedor
        contenedorEstados.appendChild(clasificacion);
        contenedorEstados.appendChild(prioridad);
        contenedorEstados.appendChild(origen);
        // Tarjeta dentro de la lista
        lista.appendChild(fila);

    });
}

function limpiarArchivosSeleccionados(){
    // 1. Vaciar el Set por completo
    const tarjetasSeleccionadas = document.querySelectorAll('.archivo_seleccionado');
    tarjetasSeleccionadas.forEach(archivo => {
        archivo.classList.remove('archivo_seleccionado');
    });
    archivosSeleccionados.clear()
    cantidadSeleccionados.textContent=archivosSeleccionados.size;
    espacioSeleccionado.textContent='0 MB'

}

function aplicarFiltros() {
    let resultados = archivosAlmacenamiento;
    if (archivosAlmacenamiento === null) return;
    if (filtroActual === 1) {
        resultados = resultados.filter(archivo => {
            const espacioMB = archivo.Espacio / (1024 * 1024);
            return espacioMB >= 1 && espacioMB < 10;
        });
    }

    if (filtroActual === 10) {
        resultados = resultados.filter(archivo => {
            const espacioMB = archivo.Espacio / (1024 * 1024);
            return espacioMB >= 10 && espacioMB < 100;
        });
    }

    if (filtroActual === 100) {
        resultados = resultados.filter(archivo => {
            const espacioMB = archivo.Espacio / (1024 * 1024);
            return espacioMB >= 100;
        });
    }

    if(prioridadActual!=='Todas'){
        resultados = resultados.filter(archivo => {
            return archivo.Prioridad===prioridadActual;
        });
    }



    resultados = resultados.filter(archivo =>
        archivo.Nombre.toLowerCase().includes(buscarArchivos.value.toLowerCase()) ||
        archivo.Extension.toLowerCase().includes(buscarArchivos.value.toLowerCase())||
        archivo.Prioridad.toLowerCase().includes(buscarArchivos.value.toLowerCase())
    );

    
    const visible = archivoSeleccionado !== null && resultados.some(archivo => {
            return archivo.Nombre === archivoSeleccionado.Nombre
        });
    if (archivoSeleccionado !== null && !visible) {
        archivoSeleccionado = null;
        detallesContenido.style.display = 'none';
        detallesVacio.style.display = 'flex';
    }
    archivosVisibles = resultados;
    mostrarArchivos(archivosVisibles);
}

btnseleccionarTodos.addEventListener('click', () => {

    archivosVisibles.forEach(archivo => {
        if(archivo.Origen=="Temporal"){
            archivosSeleccionados.add(archivo);
        }
    });
    mostrarArchivos(archivosVisibles);
    const cantidad = archivosSeleccionados.size;

    const totalByte = [...archivosSeleccionados].reduce((acumulador, archivo) => {
        return acumulador + archivo.Espacio;
    }, 0);
    const totalMB = (totalByte / (1024 * 1024)).toFixed(2);
    cantidadSeleccionados.textContent = cantidad;
    espacioSeleccionado.textContent = `${totalMB} MB`;

});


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
        archivosAlmacenamiento = resultado.archivos;
        mostrarArchivos(resultado.archivos);
        aplicarFiltros();

    } catch (error) {
        console.error('Error al analizar almacenamiento:', error);
    }
}

async function limpiarArchivos(){
    if(archivosSeleccionados.size==0){
        console.log('No hay archivos seleccionados')
        return
    }
        // Confirmación para limpieza de varios archivos
    if(archivosSeleccionados.size > 1){

        const confirmar = confirm(
            `¿Deseas eliminar los ${archivosSeleccionados.size} archivos seleccionados?`
        );

        if(!confirmar){
            return;
        }
    }
    const archivos=[...archivosSeleccionados]
    try{
        const respuesta=await window.electronAPI.solicitarPython({
            accion:'limpiar',
            archivos:archivos,
        })
        console.log('Respuesta completa de Python:', respuesta);
        console.log('Estado:', respuesta.estado);
        console.log('Resultado:', respuesta.resultado);
        console.log('Detalles:', respuesta.resultado.detalles);
        if (respuesta.estado !== 'correcto') {
            throw new Error(respuesta.resultado);
        }
        mostrarReporteLimpieza(respuesta.resultado);
        const archivosEliminados = respuesta.resultado.detalles.filter(
            (detalle) => detalle.estado === 'Eliminado'
        );
        const archivosFallidos = respuesta.resultado.detalles.filter(
            (detalle) => detalle.estado !== 'Eliminado'
        );
        archivosSeleccionados.clear()
        archivosFallidos.forEach(detalle => {
            const archivo=archivosAlmacenamiento.find(
                archivo=>archivo.Ruta_absoluta=== detalle.ruta_absoluta
            )
            if(archivo){
                archivosSeleccionados.add(archivo);
            }
        });
        const rutasEliminadas = archivosEliminados.map(
            (detalle) => detalle.ruta_absoluta
        );
        const eliminadosSet = new Set(rutasEliminadas);
        if (
            archivoSeleccionado &&
            eliminadosSet.has(archivoSeleccionado.Ruta_absoluta)
        ) {
            archivoSeleccionado = null;
            detallesContenido.style.display = 'none';
            detallesVacio.style.display = 'flex';
        }

        const archivosActualizados = archivosAlmacenamiento.filter(
            (archivo) => !eliminadosSet.has(archivo.Ruta_absoluta)
        );
        const totalBytesSeleccionados = [...archivosSeleccionados].reduce(
            (total, archivo) => total + archivo.Espacio,
            0
        );
        cantidadSeleccionados.textContent = archivosSeleccionados.size;
        espacioSeleccionado.textContent =
            `${(totalBytesSeleccionados / (1024 * 1024)).toFixed(2)} MB`;

        // Actualizar los contadores del almacenamiento
        totalArchivos.textContent = archivosAlmacenamiento.length;
        archivosAlmacenamiento=archivosActualizados;
        // Recalcular espacio ocupado
        const espacioTotal = archivosAlmacenamiento.reduce(
            (total, archivo) => total + archivo.Espacio,
            0
        );

        // Mostrar espacio en MB
        espacioAnalizado.textContent =
            `${(espacioTotal / (1024 * 1024)).toFixed(2)} MB`;
        aplicarFiltros()
        console.log('Archivos eliminados:', respuesta.resultado.eliminados);
        console.log('Archivos fallidos:', respuesta.resultado.fallidos);
    }
    catch(error){
        console.error('Error al limpiar archivos:', error);
    }
}


function mostrarReporteLimpieza(resultado) {

    // Mostrar el contenedor
    reporteLimpieza.hidden = false;

    // Actualizar cantidades
    totalEliminados.textContent = resultado.eliminados;
    totalFallidos.textContent = resultado.fallidos;

    // Limpiar resultados 
    listaResultadosLimpieza.innerHTML = '';

    // Recorrer los detalles recibidos de Python
    resultado.detalles.forEach(detalle => {

        const elemento = document.createElement('div');
        elemento.classList.add('resultado_archivo');

        const nombre = document.createElement('strong');
        nombre.textContent = detalle.nombre;

        const estado = document.createElement('span');
        estado.textContent = detalle.estado;

        elemento.append(nombre, estado);

        listaResultadosLimpieza.appendChild(elemento);
    });
}

async function cargarHistorial() {
    try {
        const respuesta = await window.electronAPI.solicitarPython({
            accion: 'leer_historial'
        });

        const historial = respuesta.resultado.ejecuciones;
        const listaHistorial = document.querySelector('#listaHistorial');

        listaHistorial.textContent = '';

        if (historial.length === 0) {
            const mensaje = document.createElement('p');
            mensaje.textContent = 'Todavía no hay registros';
            listaHistorial.appendChild(mensaje);
            return;
        }

        historial.forEach(registro => {
            const tarjeta = document.createElement('div');
            tarjeta.classList.add('registro_historial');

            const tipo = document.createElement('p');
            tipo.textContent = `Actividad: ${registro.tipo}`;
            tipo.classList.add('historial_tipo');

            const fecha = document.createElement('p');
            fecha.textContent = `Fecha: ${registro.fecha}`;

            tarjeta.append(tipo, fecha);

            // Compatibilidad con registros antiguos y nuevos
            const resultado = registro.resultado ?? registro;
            console.log('Registro completo:', registro);
            console.log('Resultado obtenido:', resultado);

            if (registro.tipo === 'limpieza') {
                const eliminados = document.createElement('p');
                eliminados.textContent =
                    `Archivos eliminados: ${resultado.eliminados}`;

                const fallidos = document.createElement('p');
                fallidos.textContent =
                    `Archivos fallidos: ${resultado.fallidos}`;

                tarjeta.append(eliminados, fallidos);

            } else if (registro.tipo === 'diagnostico') {
                const cpu = document.createElement('p');
                cpu.textContent =
                    `CPU: ${resultado.cpu_porcentaje}%`;

                const ram = document.createElement('p');
                ram.textContent =
                    `RAM: ${resultado.ram_porcentaje}%`;

                const disco = document.createElement('p');
                disco.textContent =
                    `Disco: ${resultado.disco_porcentaje}%`;

                tarjeta.append(cpu, ram, disco);

            } else if (registro.tipo === 'almacenamiento') {
                const total = document.createElement('p');
                total.textContent =
                    `Archivos encontrados: ${resultado.total_archivos}`;

                tarjeta.appendChild(total);
            }

            listaHistorial.appendChild(tarjeta);
        });

    } catch (error) {
        console.error('Error al cargar el historial:', error);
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

