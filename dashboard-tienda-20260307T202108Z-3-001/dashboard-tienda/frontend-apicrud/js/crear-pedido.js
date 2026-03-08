const d = document;
let selectCliente   = d.querySelector("#id_cliente");
let selectMetodo    = d.querySelector("#metodo_pago");
let descuentoInput  = d.querySelector("#descuento");
let aumentoInput    = d.querySelector("#aumento");
let totalSpan       = d.querySelector("#total-pedido");
let carritoBody     = d.querySelector("#tabla-carrito tbody");
let formulario      = d.querySelector("#formulario-pedido");
let selectProducto  = d.querySelector("#select-producto");
let cantidadInput   = d.querySelector("#cantidad-producto");
let btnAgregar      = d.querySelector("#btn-agregar-producto");
let pedidoUpdate;

let carrito = [];

d.addEventListener("DOMContentLoaded", () => {
    cargarClientes();
    cargarProductos();
    pedidoUpdate = JSON.parse(localStorage.getItem("pedidoEdit"));
    if (pedidoUpdate) {
        loadPedidoEdit();
    }

    descuentoInput.addEventListener("input", calcularTotal);
    aumentoInput.addEventListener("input", calcularTotal);

    btnAgregar.addEventListener("click", () => {
        let productoId = selectProducto.value;
        let cantidad   = parseInt(cantidadInput.value);
        if (!productoId || !cantidad || cantidad < 1) {
            alert("Selecciona un producto y una cantidad válida");
            return;
        }
        let option = selectProducto.options[selectProducto.selectedIndex];
        let precio = parseFloat(option.dataset.precio);
        let nombre = option.text;

        let existente = carrito.find(p => p.id_producto == productoId);
        if (existente) {
            existente.cantidad += cantidad;
        } else {
            carrito.push({ id_producto: parseInt(productoId), nombre, precio, cantidad });
        }
        renderCarrito();
        calcularTotal();
        cantidadInput.value = 1;
    });

    formulario.addEventListener("submit", (e) => {
        e.preventDefault();
        if (pedidoUpdate) {
            sendUpdatePedido();
        } else {
            sendCreatePedido();
        }
    });
});

async function cargarClientes() {
    try {
        let res = await fetch("http://localhost:3000/api/clientes", {
            headers: { "Content-Type": "application/json" }
        });
        let clientes = await res.json();
        clientes.forEach(c => {
            let opt = document.createElement("option");
            opt.value = c.id_cliente;
            opt.textContent = `${c.nombre} ${c.apellido}`;
            selectCliente.appendChild(opt);
        });
    } catch (error) {
        console.log(error);
    }
}

async function cargarProductos() {
    try {
        let res = await fetch("http://localhost:3000/api/productos", {
            headers: { "Content-Type": "application/json" }
        });
        let productos = await res.json();
        productos.forEach(p => {
            let opt = document.createElement("option");
            opt.value = p.id;
            opt.textContent = `${p.nombre} - $${Number(p.precio).toLocaleString('es-CO')}`;
            opt.dataset.precio = p.precio;
            selectProducto.appendChild(opt);
        });
    } catch (error) {
        console.log(error);
    }
}

function renderCarrito() {
    carritoBody.innerHTML = "";
    carrito.forEach((item, i) => {
        let subtotal = item.precio * item.cantidad;
        let row = document.createElement("tr");
        row.innerHTML = `
            <td>${item.nombre}</td>
            <td>$${Number(item.precio).toLocaleString('es-CO')}</td>
            <td>${item.cantidad}</td>
            <td>$${Number(subtotal).toLocaleString('es-CO')}</td>
            <td>
                <button type="button" onclick="quitarProducto(${i})" class="btn btn-danger btn-sm">
                    <i class="fas fa-times"></i>
                </button>
            </td>
        `;
        carritoBody.appendChild(row);
    });
}

function quitarProducto(i) {
    carrito.splice(i, 1);
    renderCarrito();
    calcularTotal();
}

function calcularTotal() {
    let subtotal = carrito.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
    let descuento = parseFloat(descuentoInput.value) || 0;
    let aumento   = parseFloat(aumentoInput.value)   || 0;
    let total = subtotal - descuento + aumento;
    totalSpan.textContent = `$${Number(total).toLocaleString('es-CO')}`;
}

async function sendCreatePedido() {
    let idCliente  = selectCliente.value;
    let metodoPago = selectMetodo.value;

    if (!idCliente || idCliente === "Seleccionar Cliente") {
        alert("Selecciona un cliente");
        return;
    }
    if (!metodoPago || metodoPago === "Seleccionar Método de Pago") {
        alert("Selecciona un método de pago");
        return;
    }
    if (carrito.length === 0) {
        alert("Agrega al menos un producto al pedido");
        return;
    }

    let data = {
        id_cliente:  parseInt(idCliente),
        metodo_pago: metodoPago,
        descuento:   parseFloat(descuentoInput.value) || 0,
        aumento:     parseFloat(aumentoInput.value)   || 0,
        productos:   carrito.map(p => ({
            id_producto: p.id_producto,
            precio:      p.precio,
            cantidad:    p.cantidad
        }))
    };

    try {
        let res = await fetch("http://localhost:3000/api/pedidos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        let mensaje = await res.json();
        alert(mensaje.message);
        location.href = "listado-pedidos.html";
    } catch (error) {
        console.log(error);
    }
}

async function sendUpdatePedido() {
    let idCliente  = selectCliente.value;
    let metodoPago = selectMetodo.value;

    let data = {
        id_cliente:  parseInt(idCliente) || pedidoUpdate.id_cliente,
        metodo_pago: metodoPago !== "Seleccionar Método de Pago" ? metodoPago : pedidoUpdate.metodo_pago,
        descuento:   parseFloat(descuentoInput.value) || 0,
        aumento:     parseFloat(aumentoInput.value)   || 0
    };

    try {
        let res = await fetch(`http://localhost:3000/api/pedidos/${pedidoUpdate.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        let mensaje = await res.json();
        alert(mensaje.message);
        localStorage.removeItem("pedidoEdit");
        location.href = "listado-pedidos.html";
    } catch (error) {
        console.log(error);
    }
}

function loadPedidoEdit() {
    descuentoInput.value = pedidoUpdate.descuento || 0;
    aumentoInput.value   = pedidoUpdate.aumento   || 0;

    setTimeout(() => {
        for (let opt of selectMetodo.options) {
            if (opt.value === pedidoUpdate.metodo_pago) {
                opt.selected = true;
                break;
            }
        }
    }, 0);

    let h1 = d.querySelector(".h3");
    if (h1) h1.textContent = `Editar Pedido #${pedidoUpdate.id}`;
    let btnSubmit = formulario.querySelector("button[type='submit']");
    if (btnSubmit) btnSubmit.textContent = "Actualizar Pedido";

    calcularTotal();
}
