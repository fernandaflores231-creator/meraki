// -----------------------------
// script.js — carrito unificado
// -----------------------------

/*
 Requisitos HTML (para que todo funcione):
 - En páginas de producto: botón con onclick="agregarAlCarrito(this)" dentro de .producto (data-nombre y data-precio).
 - En carrito.html: <div id="lista-carrito"></div> y <span id="total">$0</span>  (o id="total" en algún elemento).
 - En carrito.html: <button id="btn-pagar">Proceder al pago</button> (opcional si usas onclick inline).
 - En pago.html: formulario con id="formPago" y campos con ids nombre, correo, telefono, direccion, tarjeta, exp, cvv.
 - Opcional: en header un elemento con id="cart-count" o id="cart-total" para mostrar resumen.
*/

// Helper: lee carrito de localStorage
function obtenerCarrito() {
    return JSON.parse(localStorage.getItem("carrito")) || [];
}

// Helper: guarda carrito en localStorage
function guardarCarrito(carrito) {
    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarIndicadores(); // actualizar badge/total en todas las páginas si existe
}

// Actualiza contador/badge o total mostrado en header (si existen elementos)
function actualizarIndicadores() {
    const carrito = obtenerCarrito();
    const cantidadTotal = carrito.reduce((acc, it) => acc + (it.cantidad || 1), 0);
    const sumaTotal = carrito.reduce((acc, it) => acc + ( (it.precio || 0) * (it.cantidad || 1) ), 0);

    // badge con número de items
    const badge = document.getElementById("cart-count");
    if (badge) badge.textContent = cantidadTotal;

    // span con total (sin signo)
    const cartTotalSpan = document.getElementById("cart-total");
    if (cartTotalSpan) cartTotalSpan.textContent = sumaTotal;

    // span o elemento total (con $) (usado en carrito.html)
    const totalEl = document.getElementById("total");
    if (totalEl) totalEl.textContent = "$" + sumaTotal;
}

// ========================
// AGREGAR AL CARRITO
// ========================
function agregarAlCarrito(btn) {
    const productoEl = btn.closest(".producto");
    if (!productoEl) {
        console.warn("No se encontró el contenedor .producto");
        return;
    }

    const nombre = productoEl.dataset.nombre;
    const precio = Number(productoEl.dataset.precio);

    if (!nombre || isNaN(precio)) {
        alert("Producto inválido (falta nombre o precio).");
        return;
    }

    let carrito = obtenerCarrito();

    // Buscar por nombre (puedes adaptar si usas ID único)
    const idx = carrito.findIndex(item => item.nombre === nombre);
    if (idx >= 0) {
        carrito[idx].cantidad = (carrito[idx].cantidad || 1) + 1;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }

    guardarCarrito(carrito);

    // si en la página hay un elemento para mostrar el total o cantidad, lo actualizamos inmediatamente
    actualizarIndicadores();

    // feedback al usuario
    alert(nombre + " fue agregado al carrito");
}

// ========================
// MOSTRAR CARRITO (carrito.html)
// ========================
function cargarCarrito() {
    const contenedor = document.getElementById("lista-carrito");
    const totalElement = document.getElementById("total"); // espera mostrar como "$123"

    if (!contenedor) return; // si no estamos en carrito.html no hace falta

    const carrito = obtenerCarrito();
    contenedor.innerHTML = "";

    if (carrito.length === 0) {
        contenedor.innerHTML = "<p>Tu carrito está vacío.</p>";
        if (totalElement) totalElement.textContent = "$0";
        actualizarIndicadores();
        return;
    }

    let total = 0;

    carrito.forEach((item, index) => {
        total += item.precio * (item.cantidad || 1);

        const li = document.createElement("div");
        li.className = "item-carrito";
        li.innerHTML = `
            <div class="info-item">
                <strong>${item.nombre}</strong>
                <div>Precio: $${item.precio}</div>
                <div>Cantidad: ${item.cantidad || 1}</div>
            </div>
            <div class="acciones-item">
                <button class="btn-eliminar" data-index="${index}">Eliminar</button>
            </div>
        `;
        contenedor.appendChild(li);
    });

    if (totalElement) totalElement.textContent = "$" + total;
    actualizarIndicadores();

    // delegación de evento para botones eliminar
    contenedor.querySelectorAll(".btn-eliminar").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = Number(btn.dataset.index);
            eliminarProductoPorIndex(idx);
        });
    });
}

// Eliminar por índice (más seguro si hay items con mismo nombre)
function eliminarProductoPorIndex(index) {
    let carrito = obtenerCarrito();
    if (index < 0 || index >= carrito.length) return;
    carrito.splice(index, 1);
    guardarCarrito(carrito);
    cargarCarrito();
}

// ========================
// VACIAR CARRITO
// ========================
function vaciarCarrito() {
    if (!confirm("¿Deseas vaciar el carrito?")) return;
    localStorage.removeItem("carrito");
    cargarCarrito();
    actualizarIndicadores();
}

// ========================
// IR AL PAGO
// ========================
function irAlPago() {
    // Si el carrito está vacío, avisar
    const carrito = obtenerCarrito();
    if (!carrito || carrito.length === 0) {
        alert("Tu carrito está vacío. Agrega productos antes de proceder al pago.");
        return;
    }
    window.location.href = "pago.html";
}

// ========================
// CONFIRMAR COMPRA (OPCIÓN A)
// ========================
function confirmarCompra() {
    alert("Compra realizada con éxito ✔️\n¡Gracias por tu compra!");
    localStorage.removeItem("carrito");
    // actualizar indicadores por si el header tiene badge
    actualizarIndicadores();
    // redirigir al inicio
    window.location.href = "index.html";
}

// ========================
// VALIDACIÓN DEL FORMULARIO EN pago.html
// (se engancha si existe form con id formPago)
// ========================
document.addEventListener("DOMContentLoaded", () => {
    // si estamos en carrito.html cargamos el carrito
    cargarCarrito();

    // boton proceder al pago (si existe con id 'btn-pagar' o clase)
    const btnPagar = document.getElementById("btn-pagar") || document.querySelector(".btn-pagar");
    if (btnPagar) {
        btnPagar.addEventListener("click", irAlPago);
    }

    // formPago validation (solo si existe)
    const form = document.getElementById("formPago") || document.getElementById("form-pago") || document.querySelector(".formulario-pago");
    if (form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();

            // buscar inputs por ids conocidos (si no existen, asumimos que el form es inválido)
            const nombre = document.getElementById("nombre") ? document.getElementById("nombre").value.trim() : "";
            const correo = document.getElementById("correo") ? document.getElementById("correo").value.trim() : "";
            const telefono = document.getElementById("telefono") ? document.getElementById("telefono").value.trim() : "";
            const direccion = document.getElementById("direccion") ? document.getElementById("direccion").value.trim() : "";
            const tarjeta = document.getElementById("tarjeta") ? document.getElementById("tarjeta").value.trim() : "";
            const exp = document.getElementById("exp") ? document.getElementById("exp").value.trim() : "";
            const cvv = document.getElementById("cvv") ? document.getElementById("cvv").value.trim() : "";

            // validaciones básicas
            if (!nombre || !correo || !telefono || !direccion || !tarjeta || !exp || !cvv) {
                alert("Por favor completa todos los campos.");
                return;
            }

            if (tarjeta.replace(/\s+/g,'').length < 13) {
                alert("Número de tarjeta inválido.");
                return;
            }

            if (cvv.length < 3) {
                alert("CVV inválido.");
                return;
            }

            // todo ok -> confirmar compra
            confirmarCompra();
        });
    }
});


function enviarWhatsApp(e) {
  e.preventDefault();

  let nombre = document.querySelector('[name="nombre"]').value;
  let talla = document.querySelector('[name="talla"]').value;
  let color = document.querySelector('[name="color"]').value;
  let idea = document.querySelector('[name="idea"]').value;

  let mensaje = `Nuevo Diseño Personalizado%0A
  Nombre: ${nombre}%0A
  Talla: ${talla}%0A
  Color: ${color}%0A
  Idea: ${idea}`;

  window.open("https://wa.me/52TU_NUMERO?text=" + mensaje);
}
    