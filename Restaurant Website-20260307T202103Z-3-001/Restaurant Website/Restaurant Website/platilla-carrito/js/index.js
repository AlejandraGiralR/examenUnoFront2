// ==========================================
// INDEX.JS - Lógica para la página principal
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

  // Agregar evento de click a todos los botones de producto
  document.querySelectorAll('.card.producto').forEach(card => {
    const boton = card.querySelector('h5 span');
    if (!boton) return;

    boton.style.cursor = 'pointer';

    boton.addEventListener('click', (e) => {
      e.preventDefault();
      const id     = card.dataset.id;
      const nombre = card.dataset.name;
      const precio = card.dataset.price;
      const imagen = card.dataset.image;

      agregarProducto(id, nombre, precio, imagen);
    });
  });

  // Enlace del icono del carrito -> ir a cart.html
  const iconoCarrito = document.querySelector('.carrito');
  if (iconoCarrito) {
    iconoCarrito.style.cursor = 'pointer';
    iconoCarrito.addEventListener('click', () => {
      window.location.href = 'cart.html';
    });
  }

});
