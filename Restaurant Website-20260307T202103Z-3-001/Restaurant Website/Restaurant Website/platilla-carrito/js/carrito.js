// ==========================================
// CARRITO.JS - Utilidades compartidas del carrito
// ==========================================

const API_URL = 'http://localhost:3000/api';

// ---- localStorage ----

function obtenerCarrito() {
  return JSON.parse(localStorage.getItem('carrito')) || [];
}

function guardarCarrito(carrito) {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  actualizarContador();
}

function limpiarCarrito() {
  localStorage.removeItem('carrito');
  actualizarContador();
}

// ---- Operaciones del carrito ----

function agregarProducto(id, nombre, precio, imagen) {
  id = parseInt(id);
  precio = parseFloat(precio);
  const carrito = obtenerCarrito();
  const existente = carrito.find(p => p.id === id);

  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ id, nombre, precio, cantidad: 1, imagen });
  }

  guardarCarrito(carrito);
  mostrarNotificacion(`✓ ${nombre} agregado al carrito`);
}

function eliminarDelCarrito(id) {
  id = parseInt(id);
  const carrito = obtenerCarrito().filter(p => p.id !== id);
  guardarCarrito(carrito);
}

function actualizarCantidad(id, delta) {
  id = parseInt(id);
  const carrito = obtenerCarrito();
  const producto = carrito.find(p => p.id === id);
  if (producto) {
    producto.cantidad = Math.max(1, producto.cantidad + delta);
    guardarCarrito(carrito);
  }
}

function setCantidad(id, cantidad) {
  id = parseInt(id);
  const carrito = obtenerCarrito();
  const producto = carrito.find(p => p.id === id);
  if (producto) {
    producto.cantidad = Math.max(1, cantidad);
    guardarCarrito(carrito);
  }
}

function calcularSubtotal() {
  return obtenerCarrito().reduce((acc, p) => acc + (p.precio * p.cantidad), 0);
}

// ---- UI helpers ----

function actualizarContador() {
  const contador = document.querySelector('.contar-pro');
  if (!contador) return;
  const total = obtenerCarrito().reduce((acc, p) => acc + p.cantidad, 0);
  contador.textContent = total;
}

function mostrarNotificacion(mensaje) {
  const toast = document.createElement('div');
  toast.textContent = mensaje;
  toast.style.cssText = `
    position: fixed; bottom: 24px; right: 24px;
    background: #ffc800; color: #000;
    padding: 12px 20px; border-radius: 8px;
    z-index: 9999; font-weight: bold;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    animation: fadeIn .3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// Actualizar contador al cargar la página
document.addEventListener('DOMContentLoaded', actualizarContador);
