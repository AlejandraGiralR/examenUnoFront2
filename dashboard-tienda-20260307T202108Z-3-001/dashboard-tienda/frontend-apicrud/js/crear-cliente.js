const d = document;
let nombreInput     = d.querySelector("#nombre-cli");
let apellidoInput   = d.querySelector("#apellido-cli");
let emailInput      = d.querySelector("#email-cli");
let celularInput    = d.querySelector("#celular-cli");
let direccionInput  = d.querySelector("#direccion-cli");
let direccion2Input = d.querySelector("#direccion2-cli");
let descripcionInput= d.querySelector("#descripcion-cli");
let btnCreate       = d.querySelector(".btn-create");
let btnUpdate       = d.querySelector(".btn-update");
let clienteUpdate;

d.addEventListener("DOMContentLoaded", () => {
    clienteUpdate = JSON.parse(localStorage.getItem("clienteEdit"));
    if (clienteUpdate != null) {
        loadClienteEdit();
    }
});

btnCreate.addEventListener("click", () => {
    let dataCliente = getDataCliente();
    if (dataCliente) sendDataCliente(dataCliente);
});

let getDataCliente = () => {
    if (!nombreInput.value || !apellidoInput.value || !emailInput.value ||
        !celularInput.value || !direccionInput.value) {
        alert("Los campos Nombre, Apellido, Email, Celular y Dirección son obligatorios");
        return null;
    }
    return {
        nombre:      nombreInput.value,
        apellido:    apellidoInput.value,
        email:       emailInput.value,
        celular:     celularInput.value,
        direccion:   direccionInput.value,
        direccion2:  direccion2Input.value,
        descripcion: descripcionInput.value
    };
};

let sendDataCliente = async (data) => {
    let url = "http://localhost:3000/api/clientes/";
    try {
        let respuesta = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        if (respuesta.status === 406) {
            alert("Los datos enviados no son admitidos");
        } else {
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.href = "listado-clientes.html";
        }
    } catch (error) {
        console.log(error);
    }
};

let loadClienteEdit = () => {
    nombreInput.value      = clienteUpdate.nombre;
    apellidoInput.value    = clienteUpdate.apellido;
    emailInput.value       = clienteUpdate.email;
    celularInput.value     = clienteUpdate.celular;
    direccionInput.value   = clienteUpdate.direccion;
    direccion2Input.value  = clienteUpdate.direccion2 || "";
    descripcionInput.value = clienteUpdate.descripcion || "";

    btnCreate.classList.add("d-none");
    btnUpdate.classList.remove("d-none");

    btnUpdate.addEventListener("click", () => {
        let dataCliente = getDataCliente();
        if (dataCliente) {
            dataCliente.id_cliente = clienteUpdate.id_cliente;
            localStorage.removeItem("clienteEdit");
            sendUpdateCliente(dataCliente);
        }
    });
};

let sendUpdateCliente = async (data) => {
    let url = `http://localhost:3000/api/clientes/${data.id_cliente}`;
    try {
        let respuesta = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        if (respuesta.status === 406) {
            alert("Los datos enviados no son admitidos");
        } else {
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.href = "listado-clientes.html";
        }
    } catch (error) {
        console.log(error);
    }
};
