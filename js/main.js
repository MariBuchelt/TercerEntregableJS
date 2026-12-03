const coeficienteProteina = 1.6;
const nivelesActividad = ["", "Sedentario", "Ligera", "Moderada", "Intensa"];
let proximoId = 1;

class Persona {
    constructor(nombre, edad, peso, altura, sexo, nivelActividad) {
        this.id = proximoId;
        proximoId++;
        this.nombre = nombre;
        this.edad = edad;
        this.peso = peso;
        this.altura = altura;
        this.sexo = sexo;
        this.nivelActividad = nivelActividad;
    }

    alturaEnMetros() {
        return this.altura / 100;
    }
}

const personasDeEjemplo = [
    { nombre: "Ana", edad: 28, peso: 60, altura: 165, sexo: "femenino", nivelActividad: "2" },
    { nombre: "Juan", edad: 35, peso: 80, altura: 180, sexo: "masculino", nivelActividad: "3" },
    { nombre: "María", edad: 22, peso: 55, altura: 158, sexo: "femenino", nivelActividad: "1" },
    { nombre: "Pedro", edad: 40, peso: 90, altura: 175, sexo: "masculino", nivelActividad: "4" },
];

const personas = [];

function obtenerPersonas() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const datosGuardados = localStorage.getItem("personas");
            if (datosGuardados === null) {
                resolve(personasDeEjemplo);
                return;
            }
            try {
                resolve(JSON.parse(datosGuardados));
            } catch (error) {
                reject("No se pudieron leer los datos guardados.");
            }
        }, 1500);
    });
}

function guardarPersonas() {
    localStorage.setItem("personas", JSON.stringify(personas));
}

const formulario = document.getElementById("formPersona");
const inputNombre = document.getElementById("nombre");
const inputEdad = document.getElementById("edad");
const inputPeso = document.getElementById("peso");
const inputAltura = document.getElementById("altura");
const selectSexo = document.getElementById("sexo");
const selectActividad = document.getElementById("nivelActividad");
const erroresFormulario = document.getElementById("erroresFormulario");
const contenedorPersonas = document.getElementById("contenedorPersonas");
const estadisticas = document.getElementById("estadisticas");
const mensaje = document.querySelector("#mensaje");
const buscador = document.querySelector("#buscador");
const filtroSexo = document.querySelector("#filtroSexo");
const tituloFormulario = document.getElementById("tituloFormulario");
const botonEnviar = document.getElementById("botonEnviar");
const botonCancelar = document.getElementById("botonCancelar");
let idEnEdicion = null;
let temporizadorMensaje;

function calcularGEB(edad, peso, altura) {
    let geb = 10 * peso + 6.25 * altura - 5 * edad;
    return geb;
}

const calcularGastoEnergeticoTotal = (geb, sexo) => sexo === "masculino" ? geb + 5 : geb - 161;


const calcularProteina = (peso) => peso * coeficienteProteina;

function calcularSegunActividadFisica(gastoEnergeticoTotal, nivelActividad) {
    let multiplicador;
    switch(nivelActividad) {
        case '1':
            multiplicador = 1.2;
            break;
        case '2':
            multiplicador = 1.375;
            break;
        case '3':
            multiplicador = 1.55;
            break;
        case '4':
            multiplicador = 1.725;
            break;
        default:
            multiplicador = 1.2;
    }
    return gastoEnergeticoTotal * multiplicador;
}

function calcularGET(persona) {
    const { edad, peso, altura, sexo, nivelActividad } = persona;
    const geb = calcularGEB(edad, peso, altura);
    const gasto = calcularGastoEnergeticoTotal(geb, sexo);
    return calcularSegunActividadFisica(gasto, nivelActividad);
}

function calcularIMC(persona) {
    const metros = persona.alturaEnMetros();
    return persona.peso / (metros * metros);
}

function calcularPromedios() {
    const totales = personas.reduce((acumulador, persona) => {
        acumulador.edad += persona.edad;
        acumulador.peso += persona.peso;
        acumulador.altura += persona.altura;
        return acumulador;
    }, { edad: 0, peso: 0, altura: 0 });

    const cantidad = personas.length;
    return {
        edad: (totales.edad / cantidad).toFixed(1),
        peso: (totales.peso / cantidad).toFixed(1),
        altura: (totales.altura / cantidad).toFixed(1),
    };
}

const esTextoValido = (texto) => texto !== "" && isNaN(texto);
const esNumeroPositivo = (numero) => !isNaN(numero) && numero > 0;

function validarDatos(nombre, edad, peso, altura, sexo) {
    const errores = [];
    if (!esTextoValido(nombre)) {
        errores.push("Nombre no válido.");
    }
    if (!esNumeroPositivo(edad)) {
        errores.push("Edad no válida.");
    }
    if (!esNumeroPositivo(peso)) {
        errores.push("Peso no válido.");
    }
    if (!esNumeroPositivo(altura)) {
        errores.push("Altura no válida.");
    }
    if (sexo === "") {
        errores.push("Seleccioná un sexo.");
    }
    return errores;
}

function mostrarErrores(errores) {
    erroresFormulario.innerHTML = "";
    errores.forEach((error) => {
        const item = document.createElement("li");
        item.innerText = error;
        erroresFormulario.appendChild(item);
    });
}

function mostrarMensaje(texto, tipo) {
    clearTimeout(temporizadorMensaje);
    mensaje.innerText = texto;
    mensaje.className = "mensaje " + tipo;
    mensaje.hidden = false;
}

function ocultarMensajeDespues(id) {
    temporizadorMensaje = setTimeout(() => {
        mensaje.hidden = true;
        const tarjeta = document.getElementById(`persona-${id}`);
        if (tarjeta) {
            tarjeta.classList.remove("resaltada");
        }
    }, 3000);
}

function crearTarjeta(persona) {
    const { id, nombre, edad, peso, altura, sexo } = persona;
    const actividad = nivelesActividad[persona.nivelActividad];
    const get = calcularGET(persona).toFixed(0);
    const proteina = calcularProteina(peso).toFixed(0);
    const imc = calcularIMC(persona).toFixed(1);

    const tarjeta = document.createElement("article");
    tarjeta.className = `tarjeta ${sexo}`;
    tarjeta.id = `persona-${id}`;
    tarjeta.innerHTML = `
        <h3>${nombre}</h3>
        <p class="detalle">${edad} años - ${peso} kg - ${altura} cm</p>
        <p class="detalle">Actividad: ${actividad}</p>
        <div class="resultados">
            <p><strong>${get}</strong>kcal/día</p>
            <p><strong>${proteina} g</strong>proteína</p>
            <p><strong>${imc}</strong>IMC</p>
        </div>
        <div class="acciones">
            <button class="boton boton-secundario boton-editar">Editar</button>
            <button class="boton boton-peligro boton-eliminar">Eliminar</button>
        </div>
    `;

    const botonEditar = tarjeta.querySelector(".boton-editar");
    const botonEliminar = tarjeta.querySelector(".boton-eliminar");
    botonEditar.addEventListener("click", () => cargarPersonaEnFormulario(id));
    botonEliminar.addEventListener("click", () => eliminarPersona(id));

    return tarjeta;
}

function renderizarPersonas(lista) {
    contenedorPersonas.innerHTML = "";

    if (lista.length === 0) {
        contenedorPersonas.innerHTML = `<p class="vacio">No hay personas para mostrar.</p>`;
        return;
    }

    lista.forEach((persona) => {
        contenedorPersonas.appendChild(crearTarjeta(persona));
    });
}

function renderizarEstadisticas() {
    if (personas.length === 0) {
        estadisticas.innerHTML = "";
        return;
    }
    const promedios = calcularPromedios();
    const cantidad = personas.length;
    estadisticas.innerHTML = `
        <div class="estadistica"><span>Personas</span><strong>${cantidad}</strong></div>
        <div class="estadistica"><span>Edad promedio</span><strong>${promedios.edad}</strong></div>
        <div class="estadistica"><span>Peso promedio</span><strong>${promedios.peso} kg</strong></div>
        <div class="estadistica"><span>Altura promedio</span><strong>${promedios.altura} cm</strong></div>
    `;
}

function filtrarPersonas() {
    const texto = buscador.value.toLowerCase();
    const sexo = filtroSexo.value;
    return personas.filter((persona) => {
        const coincideNombre = persona.nombre.toLowerCase().includes(texto);
        const coincideSexo = sexo === "todos" || persona.sexo === sexo;
        return coincideNombre && coincideSexo;
    });
}

function actualizarVista() {
    renderizarPersonas(filtrarPersonas());
    renderizarEstadisticas();
}

function eliminarPersona(id) {
    const persona = personas.find((p) => p.id === id);
    const indice = personas.indexOf(persona);
    personas.splice(indice, 1);
    if (idEnEdicion === id) {
        salirDeEdicion();
    }
    guardarPersonas();
    actualizarVista();
    mostrarMensaje(`Se eliminó a ${persona.nombre}.`, "error");
    ocultarMensajeDespues();
}

function cargarPersonaEnFormulario(id) {
    const persona = personas.find((p) => p.id === id);
    inputNombre.value = persona.nombre;
    inputEdad.value = persona.edad;
    inputPeso.value = persona.peso;
    inputAltura.value = persona.altura;
    selectSexo.value = persona.sexo;
    selectActividad.value = persona.nivelActividad;

    idEnEdicion = id;
    tituloFormulario.innerText = `Editar a ${persona.nombre}`;
    botonEnviar.innerText = "Guardar cambios";
    botonCancelar.hidden = false;
    erroresFormulario.innerHTML = "";
    inputNombre.focus();
}

function salirDeEdicion() {
    idEnEdicion = null;
    formulario.reset();
    tituloFormulario.innerText = "Agregar persona";
    botonEnviar.innerText = "Agregar";
    botonCancelar.hidden = true;
}

function resaltarTarjeta(id) {
    const tarjeta = document.getElementById(`persona-${id}`);
    if (tarjeta) {
        tarjeta.classList.add("resaltada");
    }
}

formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = inputNombre.value.trim();
    const edad = Number(inputEdad.value);
    const peso = parseFloat(inputPeso.value);
    const altura = parseFloat(inputAltura.value);
    const sexo = selectSexo.value;
    const nivelActividad = selectActividad.value;
    const errores = validarDatos(nombre, edad, peso, altura, sexo);
    mostrarErrores(errores);

    if (errores.length > 0) {
        return;
    }

    if (idEnEdicion !== null) {
        const persona = personas.find((p) => p.id === idEnEdicion);
        persona.nombre = nombre;
        persona.edad = edad;
        persona.peso = peso;
        persona.altura = altura;
        persona.sexo = sexo;
        persona.nivelActividad = nivelActividad;

        guardarPersonas();
        salirDeEdicion();
        actualizarVista();
        resaltarTarjeta(persona.id);
        mostrarMensaje(`Se actualizaron los datos de ${persona.nombre}.`, "exito");
        ocultarMensajeDespues(persona.id);
        return;
    }

    const nuevaPersona = new Persona(nombre, edad, peso, altura, sexo, nivelActividad);
    personas.push(nuevaPersona);
    guardarPersonas();
    formulario.reset();
    actualizarVista();
    resaltarTarjeta(nuevaPersona.id);

    const gastoTotal = calcularGET(nuevaPersona).toFixed(0);
    mostrarMensaje(
        `Se agregó a ${nuevaPersona.nombre}. Gasto Energético Total: ${gastoTotal} kcal/día`,
        "exito"
    );
    ocultarMensajeDespues(nuevaPersona.id);
});

botonCancelar.addEventListener("click", () => {
    salirDeEdicion();
    erroresFormulario.innerHTML = "";
});

buscador.addEventListener("keyup", actualizarVista);
filtroSexo.addEventListener("change", actualizarVista);

async function iniciarSimulador() {
    contenedorPersonas.innerHTML = `<p class="vacio">Cargando personas...</p>`;
    try {
        const datos = await obtenerPersonas();
        datos.forEach((dato) => {
            const { nombre, edad, peso, altura, sexo, nivelActividad } = dato;
            personas.push(new Persona(nombre, edad, peso, altura, sexo, nivelActividad));
        });
    } catch (error) {
        mostrarMensaje(error, "error");
    } finally {
        actualizarVista();
    }
}

iniciarSimulador();
