// ==========================================
// CHECKOUT.JS - Página de checkout (checkout.html)
// ==========================================

const DOMICILIO = 3.00;

// ---- Mostrar resumen del carrito ----

function cargarCarritoEnCheckout() {
  const carrito  = obtenerCarrito();
  const detalle  = document.getElementById('detalle-productos-checkout');
  const totalEl  = document.getElementById('total-checkout');

  if (!detalle) return;

  if (carrito.length === 0) {
    detalle.innerHTML = `
      <p class="text-center">
        Tu carrito está vacío.
        <a href="index.html" style="color:#ffc800;font-weight:bold;">Ver productos</a>
      </p>`;
    if (totalEl) totalEl.textContent = '$0.00';
    return;
  }

  let html = '';
  carrito.forEach(p => {
    const prodTotal = (p.precio * p.cantidad).toFixed(2);
    html += `
      <div class="d-flex justify-content-between align-items-center mb-16">
        <p class="lead color-black">${p.nombre} <span style="color:#999;">x${p.cantidad}</span></p>
        <p class="lead">$${prodTotal}</p>
      </div>
    `;
  });

  detalle.innerHTML = html;
  actualizarTotal();
}

// ---- Cálculo de totales ----

function obtenerMetodoPago() {
  const radio = document.querySelector('[name="metodo-pago"]:checked');
  return radio ? radio.value : 'transferencia';
}

function calcularTotal() {
  const subtotal   = calcularSubtotal();
  const metodoPago = obtenerMetodoPago();
  const aumento    = metodoPago === 'contra-entrega' ? subtotal * 0.05 : 0;
  const descuento  = 0;
  const total      = subtotal + DOMICILIO + aumento - descuento;
  return { subtotal, aumento, descuento, total };
}

function actualizarTotal() {
  const { total } = calcularTotal();
  const totalEl = document.getElementById('total-checkout');
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// ---- Buscar o crear cliente por email ----

async function buscarOCrearCliente(datos) {
  // 1. Buscar entre todos los clientes
  const res = await fetch(`${API_URL}/clientes`);
  if (!res.ok) throw new Error('No se pudo conectar con el servidor');

  const clientes = await res.json();
  const existente = clientes.find(c => c.email === datos.email);
  if (existente) return existente.id_cliente;

  // 2. Crear nuevo cliente
  const crearRes = await fetch(`${API_URL}/clientes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });

  const data = await crearRes.json();

  if (crearRes.ok) return data.id;

  // 3. Si hay conflicto de email (inserción concurrente), buscar de nuevo
  if (crearRes.status === 409) {
    const res2 = await fetch(`${API_URL}/clientes`);
    const clientes2 = await res2.json();
    const existente2 = clientes2.find(c => c.email === datos.email);
    if (existente2) return existente2.id_cliente;
  }

  throw new Error(data.message || 'Error al crear el cliente');
}

// ---- Inicialización ----

document.addEventListener('DOMContentLoaded', () => {
  cargarCarritoEnCheckout();

  // Actualizar total cuando cambia el método de pago
  document.querySelectorAll('[name="metodo-pago"]').forEach(radio => {
    radio.addEventListener('change', actualizarTotal);
  });

  // Enviar formulario
  const form = document.getElementById('form-checkout');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
      alert('Tu carrito está vacío. Agrega productos antes de continuar.');
      return;
    }

    const nombres   = document.getElementById('nombres-checkout').value.trim();
    const apellidos = document.getElementById('apellidos-checkout').value.trim();
    const email     = document.getElementById('email-checkout').value.trim();
    const celular   = document.getElementById('celular-checkout').value.trim();
    const direccion = document.getElementById('direccion-checkout').value.trim();
    const direccion2= document.getElementById('direccion2-checkout').value.trim();
    const notas     = document.getElementById('notas-checkout').value.trim();
    const metodoPago= obtenerMetodoPago();

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Procesando pedido...';

    try {
      // 1. Obtener o crear cliente
      const id_cliente = await buscarOCrearCliente({
        nombre: nombres,
        apellido: apellidos,
        email,
        celular,
        direccion,
        direccion2,
        descripcion: notas
      });

      // 2. Calcular valores del pedido
      const { aumento, descuento } = calcularTotal();

      // 3. Mapear carrito al formato de la API
      const productos = carrito.map(p => ({
        id_producto: p.id,
        precio: p.precio,
        cantidad: p.cantidad
      }));

      // 4. Crear pedido en la API
      const pedidoRes = await fetch(`${API_URL}/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_cliente,
          metodo_pago: metodoPago,
          descuento: parseFloat(descuento.toFixed(2)),
          aumento: parseFloat(aumento.toFixed(2)),
          productos
        })
      });

      const pedidoData = await pedidoRes.json();

      if (pedidoRes.ok) {
        // Guardar número de pedido y redirigir
        localStorage.setItem('numeroPedido', pedidoData.id);
        limpiarCarrito();
        window.location.href = 'thankyou.html';
      } else {
        alert(`Error al crear el pedido: ${pedidoData.message}`);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Place Order';
      }

    } catch (error) {
      console.error('Error al procesar el pedido:', error);
      alert('Error de conexión. Verifica que el servidor Node.js esté corriendo en el puerto 3000.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Place Order';
    }
  });
});
