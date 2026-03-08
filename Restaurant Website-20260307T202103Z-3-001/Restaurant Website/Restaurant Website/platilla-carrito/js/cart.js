// ==========================================
// CART.JS - Página del carrito (cart.html)
// ==========================================

const COSTO_DOMICILIO = 3.00;

function cargarCarrito() {
  const carrito = obtenerCarrito();
  const tbody = document.getElementById('carrito-items');
  if (!tbody) return;

  // Limpiar filas estáticas / previas
  tbody.innerHTML = '';

  if (carrito.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center py-4">
          Tu carrito está vacío.
          <a href="index.html" style="color: #ffc800; font-weight: bold;">Ver productos</a>
        </td>
      </tr>
    `;
    actualizarTotales(0);
    return;
  }

  carrito.forEach(producto => {
    const subtotalProducto = (producto.precio * producto.cantidad).toFixed(2);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="product-block">
        <a href="#" class="remove-from-cart-btn" data-product-id="${producto.id}">
          <i class="fa-solid fa-x"></i>
        </a>
        <img src="${producto.imagen}" alt="${producto.nombre}" width="60" style="border-radius:6px;">
        <span class="h6" style="margin-left:10px;">${producto.nombre}</span>
      </td>
      <td>
        <p class="lead color-black">$${producto.precio.toFixed(2)}</p>
      </td>
      <td>
        <div class="quantity quantity-wrap">
          <div class="decrement" data-product-id="${producto.id}">
            <i class="fa-solid fa-minus"></i>
          </div>
          <input type="number" value="${producto.cantidad}" min="1" maxlength="2" size="1"
            class="number cantidad-carrito" data-product-id="${producto.id}">
          <div class="increment" data-product-id="${producto.id}">
            <i class="fa-solid fa-plus"></i>
          </div>
        </div>
      </td>
      <td>
        <h6 class="subtotal-producto" data-product-id="${producto.id}">
          $${subtotalProducto}
        </h6>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Eventos: eliminar
  tbody.querySelectorAll('.remove-from-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      eliminarDelCarrito(btn.dataset.productId);
      cargarCarrito();
    });
  });

  // Eventos: incrementar
  tbody.querySelectorAll('.increment').forEach(btn => {
    btn.addEventListener('click', () => {
      actualizarCantidad(btn.dataset.productId, 1);
      cargarCarrito();
    });
  });

  // Eventos: decrementar
  tbody.querySelectorAll('.decrement').forEach(btn => {
    btn.addEventListener('click', () => {
      actualizarCantidad(btn.dataset.productId, -1);
      cargarCarrito();
    });
  });

  // Eventos: cambio manual de cantidad
  tbody.querySelectorAll('.cantidad-carrito').forEach(input => {
    input.addEventListener('change', () => {
      setCantidad(input.dataset.productId, parseInt(input.value) || 1);
      cargarCarrito();
    });
  });

  actualizarTotales(calcularSubtotal());
}

function actualizarTotales(subtotal) {
  const total = subtotal + COSTO_DOMICILIO;

  const elSubtotal  = document.getElementById('subtotal-resumen');
  const elDomicilio = document.getElementById('domicilio-resumen');
  const elTotal     = document.getElementById('total-resumen');

  if (elSubtotal)  elSubtotal.textContent  = `$${subtotal.toFixed(2)}`;
  if (elDomicilio) elDomicilio.textContent = `$${COSTO_DOMICILIO.toFixed(2)}`;
  if (elTotal)     elTotal.textContent     = `$${total.toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', cargarCarrito);
