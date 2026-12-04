(function (app) {
  const {
    crearLista,
    filtrarProductos,
    calcularTotal,
    contarComprados,
    resumirProductos,
  } = app.logic;
  const { consultarProductos } = app.api;
  const { elementos: el, mostrarMensaje, renderizar, indicarCarga } = app.ui;
  const lista = crearLista();
  function actualizar() {
    const productos = lista.obtener();
    const resumen = resumirProductos(productos);
    const visibles = filtrarProductos(
      productos,
      el.buscar.value,
      el.estado.value,
    );
    renderizar({
      productos,
      visibles,
      total: resumen.total,
      totalVisible: calcularTotal(visibles),
      comprados: resumen.comprados,
    });
  }
  el.form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    [el.nombre, el.precio, el.cantidad].forEach((campo) => {
      campo.removeAttribute("aria-invalid");
      campo.removeAttribute("aria-describedby");
    });
    try {
      lista.agregar({
        nombre: el.nombre.value,
        precio: el.precio.value,
        cantidad: el.cantidad.value,
      });
      el.form.reset();
      actualizar();
      el.nombre.focus();
      mostrarMensaje("Producto agregado.", "success");
    } catch (error) {
      mostrarMensaje(error.message, "error");
      const campo = error.message.includes("nombre")
        ? el.nombre
        : error.message.includes("precio")
          ? el.precio
          : el.cantidad;
      campo.setAttribute("aria-invalid", "true");
      campo.setAttribute("aria-describedby", "message");
      campo.focus();
    }
  });
  let filtroPendiente;
  el.buscar.addEventListener("input", () => {
    clearTimeout(filtroPendiente);
    filtroPendiente = setTimeout(actualizar, 150);
  });
  el.estado.addEventListener("change", actualizar);
  el.lista.addEventListener("click", (evento) => {
    const control = evento.target.closest("[data-action]");
    if (!control) return;
    const id = Number(control.dataset.id);
    const botonVecino =
      control.closest("li").nextElementSibling?.querySelector("button") ||
      control.closest("li").previousElementSibling?.querySelector("button");
    if (control.dataset.action === "delete") lista.eliminar(id);
    else lista.alternar(id);
    actualizar();
    if (control.dataset.action === "delete") (botonVecino || el.nombre).focus();
    mostrarMensaje("Lista actualizada.", "success");
  });
  el.cargar.addEventListener("click", async () => {
    indicarCarga(true);
    mostrarMensaje("Cargando productos…");
    try {
      const datos = await consultarProductos(el.fallo.checked);
      datos.forEach((producto) => lista.agregar(producto));
      actualizar();
      mostrarMensaje("Productos cargados.", "success");
    } catch (error) {
      mostrarMensaje(error.message, "error");
    } finally {
      indicarCarga(false);
    }
  });
  actualizar();
})(globalThis.Compras);
