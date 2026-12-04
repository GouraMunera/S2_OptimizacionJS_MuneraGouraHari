(function (app) {
  const moneda = new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 2,
  });
  const formatoMoneda = (valor) => moneda.format(valor);
  const elementos = {
    form: document.querySelector("#product-form"),
    nombre: document.querySelector("#name"),
    precio: document.querySelector("#price"),
    cantidad: document.querySelector("#quantity"),
    buscar: document.querySelector("#search"),
    estado: document.querySelector("#status"),
    cargar: document.querySelector("#load"),
    fallo: document.querySelector("#simulate-error"),
    lista: document.querySelector("#products"),
  };
  function mostrarMensaje(texto, tipo = "info") {
    const mensaje = referencias["message"];
    mensaje.textContent = texto;
    mensaje.dataset.type = tipo;
  }
  // Crea una fila sin interpretar el nombre como HTML.
  function crearFila(producto) {
    const li = document.createElement("li");
    li.dataset.id = producto.id;
    li.className = `product${producto.comprado ? " completed" : ""}`;
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = producto.comprado;
    check.dataset.action = "toggle";
    check.dataset.id = producto.id;
    check.setAttribute(
      "aria-label",
      `Marcar ${producto.nombre} como ${producto.comprado ? "pendiente" : "comprado"}`,
    );
    const info = document.createElement("div");
    info.className = "product-info";
    const nombre = document.createElement("span");
    nombre.className = "product-name";
    nombre.textContent = producto.nombre;
    const detalle = document.createElement("small");
    detalle.textContent = `${producto.cantidad} × ${formatoMoneda(producto.precio)}`;
    info.append(nombre, detalle);
    const subtotal = document.createElement("strong");
    subtotal.textContent = formatoMoneda(producto.precio * producto.cantidad);
    const borrar = document.createElement("button");
    borrar.type = "button";
    borrar.textContent = "Quitar";
    borrar.className = "delete";
    borrar.dataset.action = "delete";
    borrar.dataset.id = producto.id;
    borrar.setAttribute("aria-label", `Quitar ${producto.nombre}`);
    li.append(check, info, subtotal, borrar);
    return li;
  }

  const referencias = {};
  for (const id of [
    "total",
    "visible-total",
    "pending",
    "done",
    "count",
    "empty",
    "message",
  ])
    referencias[id] = document.getElementById(id);
  const cache = new Map();
  function reconciliar(productos) {
    const ids = new Set(productos.map((p) => p.id));
    for (const [id, fila] of cache) {
      if (!ids.has(id)) {
        fila.remove();
        cache.delete(id);
      }
    }
    let cursor = elementos.lista.firstChild;
    for (const producto of productos) {
      let fila = cache.get(producto.id);
      if (!fila) {
        fila = crearFila(producto);
        cache.set(producto.id, fila);
      } else {
        fila.classList.toggle("completed", producto.comprado);
        const casilla = fila.querySelector("input");
        casilla.checked = producto.comprado;
        casilla.setAttribute(
          "aria-label",
          `Marcar ${producto.nombre} como ${producto.comprado ? "pendiente" : "comprado"}`,
        );
      }
      if (fila !== cursor) elementos.lista.insertBefore(fila, cursor);
      cursor = fila.nextSibling;
    }
  }

  function renderizar({ productos, visibles, total, totalVisible, comprados }) {
    reconciliar(visibles);
    referencias["total"].textContent = formatoMoneda(total);
    referencias["visible-total"].textContent = formatoMoneda(totalVisible);
    referencias["pending"].textContent = productos.length - comprados;
    referencias["done"].textContent = comprados;
    referencias["count"].textContent = `${visibles.length} productos`;
    const vacio = referencias["empty"];
    vacio.hidden = visibles.length > 0;
    vacio.textContent = productos.length
      ? "No se encontraron productos."
      : "No hay productos en la lista.";
  }
  function indicarCarga(cargando) {
    elementos.cargar.disabled = cargando;
    elementos.cargar.textContent = cargando ? "Cargando…" : "Cargar productos";
    elementos.cargar.setAttribute("aria-busy", String(cargando));
  }

  app.ui = { elementos, mostrarMensaje, renderizar, indicarCarga };
})((globalThis.Compras = globalThis.Compras || {}));
