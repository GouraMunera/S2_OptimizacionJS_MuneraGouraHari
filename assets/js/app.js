(() => {
  // src/logic.js
  function crearLista() {
    let productos = [];
    let siguienteId = 1;
    return {
      obtener: () => productos.map((producto) => ({ ...producto })),
      agregar(datos) {
        const valido = validarProducto(datos);
        productos = [
          ...productos,
          { ...valido, id: siguienteId++, comprado: false }
        ];
      },
      alternar(id) {
        productos = productos.map(
          (p) => p.id === id ? { ...p, comprado: !p.comprado } : p
        );
      },
      eliminar(id) {
        productos = productos.filter((p) => p.id !== id);
      }
    };
  }
  function validarProducto({ nombre, precio, cantidad }) {
    const limpio = String(nombre != null ? nombre : "").trim();
    if (limpio.length < 2 || limpio.length > 60)
      throw new Error("El nombre debe tener entre 2 y 60 caracteres.");
    const valor = Number(precio);
    const unidades = Number(cantidad);
    if (!Number.isFinite(valor) || valor <= 0 || valor > 1e7)
      throw new Error("Ingres\xE1 un precio mayor que cero y de hasta \u20A110.000.000.");
    if (!Number.isInteger(unidades) || unidades < 1 || unidades > 999)
      throw new Error("La cantidad debe ser un n\xFAmero entero entre 1 y 999.");
    return { nombre: limpio, precio: valor, cantidad: unidades };
  }
  var seleccionar = (productos, condicion) => productos.filter(condicion);
  function filtrarProductos(productos, texto = "", estado = "all") {
    const busqueda = texto.trim().toLocaleLowerCase("es");
    return seleccionar(
      productos,
      (p) => p.nombre.toLocaleLowerCase("es").includes(busqueda) && (estado === "all" || (estado === "done" ? p.comprado : !p.comprado))
    );
  }
  var calcularTotal = (productos) => productos.reduce((suma, p) => suma + p.precio * p.cantidad, 0);
  var contarComprados = (productos) => seleccionar(productos, (p) => p.comprado).length;

  // src/async.js
  function consultarProductos(simularError = false) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (simularError) {
          reject(
            new Error(
              "No se pudo conectar. Desmarc\xE1 la simulaci\xF3n de error y volv\xE9 a intentar."
            )
          );
          return;
        }
        resolve([
          { nombre: "Arroz integral", precio: 1800, cantidad: 1 },
          { nombre: "Manzanas", precio: 500, cantidad: 4 },
          { nombre: "Yogurt natural", precio: 1600, cantidad: 2 }
        ]);
      }, 800);
    });
  }

  // src/ui.js
  var moneda = new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 2
  });
  var formatoMoneda = (valor) => moneda.format(valor);
  var elementos = {
    form: document.querySelector("#product-form"),
    nombre: document.querySelector("#name"),
    precio: document.querySelector("#price"),
    cantidad: document.querySelector("#quantity"),
    buscar: document.querySelector("#search"),
    estado: document.querySelector("#status"),
    cargar: document.querySelector("#load"),
    fallo: document.querySelector("#simulate-error"),
    lista: document.querySelector("#products")
  };
  function mostrarMensaje(texto, tipo = "info") {
    const mensaje = document.querySelector("#message");
    mensaje.textContent = texto;
    mensaje.dataset.type = tipo;
  }
  function crearFila(producto) {
    const li = document.createElement("li");
    li.className = `product${producto.comprado ? " completed" : ""}`;
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = producto.comprado;
    check.dataset.action = "toggle";
    check.dataset.id = producto.id;
    check.setAttribute(
      "aria-label",
      `Marcar ${producto.nombre} como ${producto.comprado ? "pendiente" : "comprado"}`
    );
    const info = document.createElement("div");
    info.className = "product-info";
    const nombre = document.createElement("span");
    nombre.className = "product-name";
    nombre.textContent = producto.nombre;
    const detalle = document.createElement("small");
    detalle.textContent = `${producto.cantidad} \xD7 ${formatoMoneda(producto.precio)}`;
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
  function renderizar({
    productos,
    visibles,
    total,
    totalVisible,
    comprados
  }) {
    elementos.lista.replaceChildren(...visibles.map(crearFila));
    document.querySelector("#total").textContent = formatoMoneda(total);
    document.querySelector("#visible-total").textContent = formatoMoneda(totalVisible);
    document.querySelector("#pending").textContent = productos.length - comprados;
    document.querySelector("#done").textContent = comprados;
    document.querySelector("#count").textContent = `${visibles.length} productos`;
    const vacio = document.querySelector("#empty");
    vacio.hidden = visibles.length > 0;
    vacio.textContent = productos.length ? "No se encontraron productos." : "No hay productos en la lista.";
  }
  function indicarCarga(cargando) {
    elementos.cargar.disabled = cargando;
    elementos.cargar.textContent = cargando ? "Cargando\u2026" : "Cargar productos";
    elementos.cargar.setAttribute("aria-busy", String(cargando));
  }

  // src/main.js
  var lista = crearLista();
  function actualizar() {
    const productos = lista.obtener();
    const visibles = filtrarProductos(
      productos,
      elementos.buscar.value,
      elementos.estado.value
    );
    renderizar({
      productos,
      visibles,
      total: calcularTotal(productos),
      totalVisible: calcularTotal(visibles),
      comprados: contarComprados(productos)
    });
  }
  elementos.form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    try {
      lista.agregar({
        nombre: elementos.nombre.value,
        precio: elementos.precio.value,
        cantidad: elementos.cantidad.value
      });
      elementos.form.reset();
      actualizar();
      elementos.nombre.focus();
      mostrarMensaje(
        "Producto agregado.",
        "success"
      );
    } catch (error) {
      mostrarMensaje(error.message, "error");
    }
  });
  elementos.buscar.addEventListener("input", actualizar);
  elementos.estado.addEventListener("change", actualizar);
  elementos.lista.addEventListener("click", (evento) => {
    const control = evento.target.closest("[data-action]");
    if (!control) return;
    const id = Number(control.dataset.id);
    if (control.dataset.action === "delete") lista.eliminar(id);
    else lista.alternar(id);
    actualizar();
    mostrarMensaje("Lista actualizada.", "success");
  });
  elementos.cargar.addEventListener("click", async () => {
    indicarCarga(true);
    mostrarMensaje("Cargando productos\u2026");
    try {
      const datos = await consultarProductos(elementos.fallo.checked);
      datos.forEach((producto) => lista.agregar(producto));
      actualizar();
      mostrarMensaje(
        "Productos cargados.",
        "success"
      );
    } catch (error) {
      mostrarMensaje(error.message, "error");
    } finally {
      indicarCarga(false);
    }
  });
  actualizar();
})();
