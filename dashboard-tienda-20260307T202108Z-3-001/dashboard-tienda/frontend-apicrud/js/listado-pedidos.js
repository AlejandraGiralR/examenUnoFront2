const tablePedidos = document.querySelector("#tabla-pedidos");

document.addEventListener("DOMContentLoaded", () => {
    getTableData();

    const searchInput = document.querySelector("#buscar-pedido");
    if (searchInput) {
        searchInput.addEventListener("keyup", () => {
            const term = searchInput.value.toLowerCase().trim();
            const pedidos = JSON.parse(localStorage.getItem("datosPedidos")) || [];
            if (term === "") {
                renderTable(pedidos);
            } else {
                const filtered = pedidos.filter(p =>
                    `${p.nombre} ${p.apellido}`.toLowerCase().includes(term) ||
                    p.email.toLowerCase().includes(term) ||
                    String(p.id).includes(term)
                );
                renderTable(filtered);
            }
        });
    }
});

let getTableData = async () => {
    let url = "http://localhost:3000/api/pedidos";
    try {
        let respuesta = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" }
        });
        if (respuesta.status === 204) {
            console.log("No se encontraron pedidos");
        } else {
            let tableData = await respuesta.json();
            localStorage.setItem("datosPedidos", JSON.stringify(tableData));
            renderTable(tableData);
        }
    } catch (error) {
        console.log(error);
    }
};

let renderTable = (data) => {
    tablePedidos.innerHTML = "";
    data.forEach((dato, i) => {
        let fecha = dato.created_at ? new Date(dato.created_at).toLocaleDateString('es-CO') : '-';
        let total = dato.total != null ? `$${Number(dato.total).toLocaleString('es-CO')}` : '-';
        let estado = dato.estado || 'Pendiente';
        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${i + 1}</td>
            <td>${dato.nombre} ${dato.apellido}</td>
            <td>${dato.email}</td>
            <td>${fecha}</td>
            <td>${total}</td>
            <td><span class="badge badge-info">${estado}</span></td>
            <td>
                <button onclick="editDataTable(${i})" type="button" class="btn btn-warning btn-sm">
                    <i class="fas fa-pencil-alt"></i>
                </button>
                <button onclick="deleteDataTable(${i})" type="button" class="btn btn-danger btn-sm">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tablePedidos.appendChild(row);
    });
};

let editDataTable = (pos) => {
    let pedidos = JSON.parse(localStorage.getItem("datosPedidos")) || [];
    let pedido = pedidos[pos];
    localStorage.setItem("pedidoEdit", JSON.stringify(pedido));
    localStorage.removeItem("datosPedidos");
    location.href = "crear-pedido.html";
};

let deleteDataTable = (pos) => {
    let pedidos = JSON.parse(localStorage.getItem("datosPedidos")) || [];
    let pedido = pedidos[pos];
    let confirmar = confirm(`¿Estás seguro de eliminar el pedido #${pedido.id} de ${pedido.nombre} ${pedido.apellido}?`);
    if (confirmar) {
        sendDeletePedido(pedido.id);
    }
};

let sendDeletePedido = async (id) => {
    let url = `http://localhost:3000/api/pedidos/${id}`;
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
