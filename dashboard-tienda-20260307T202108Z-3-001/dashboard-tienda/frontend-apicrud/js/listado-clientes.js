const tableClientes = document.querySelector("#tabla-clientes");
const searchInput = document.querySelector("#search-input-cliente");

if (searchInput) {
    searchInput.addEventListener("keyup", () => searchCliente());
}

document.addEventListener("DOMContentLoaded", () => {
    getTableData();
});

let getTableData = async () => {
    let url = "http://localhost:3000/api/clientes";
    try {
        let respuesta = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" }
        });
        if (respuesta.status === 204) {
            console.log("No se encontraron clientes");
        } else {
            let tableData = await respuesta.json();
            localStorage.setItem("datosClientes", JSON.stringify(tableData));
            renderTable(tableData);
        }
    } catch (error) {
        console.log(error);
    }
};

let renderTable = (data) => {
    tableClientes.innerHTML = "";
    data.forEach((dato, i) => {
        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${i + 1}</td>
            <td>${dato.nombre}</td>
            <td>${dato.apellido}</td>
            <td>${dato.email}</td>
            <td>${dato.celular}</td>
            <td>${dato.direccion}</td>
            <td>
                <button onclick="editDataTable(${i})" type="button" class="btn btn-warning btn-sm">
                    <i class="fas fa-pencil-alt"></i>
                </button>
                <button onclick="deleteDataTable(${i})" type="button" class="btn btn-danger btn-sm">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableClientes.appendChild(row);
    });
};

let editDataTable = (pos) => {
    let clientes = JSON.parse(localStorage.getItem("datosClientes")) || [];
    let cliente = clientes[pos];
    localStorage.setItem("clienteEdit", JSON.stringify(cliente));
    localStorage.removeItem("datosClientes");
    location.href = "crear-cliente.html";
};

let deleteDataTable = (pos) => {
    let clientes = JSON.parse(localStorage.getItem("datosClientes")) || [];
    let cliente = clientes[pos];
    let confirmar = confirm(`¿Estás seguro de eliminar al cliente: ${cliente.nombre} ${cliente.apellido}?`);
    if (confirmar) {
        sendDeleteCliente(cliente.id_cliente);
    }
};

let sendDeleteCliente = async (id) => {
    let url = `http://localhost:3000/api/clientes/${id}`;
    try {
        let respuesta = await fetch(url, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" }
        });
        if (respuesta.status === 406) {
            alert("El ID enviado no es admitido");
        } else {
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.reload();
        }
    } catch (error) {
        console.log(error);
    }
};

let searchCliente = () => {
    let clientes = JSON.parse(localStorage.getItem("datosClientes")) || [];
    let text = searchInput.value.toLowerCase();
    let filtered = clientes.filter(c =>
        c.nombre.toLowerCase().includes(text) ||
        c.apellido.toLowerCase().includes(text) ||
        c.email.toLowerCase().includes(text)
    );
    renderTable(filtered);
};
