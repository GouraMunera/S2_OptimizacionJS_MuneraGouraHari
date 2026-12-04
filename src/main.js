import {
  crearLista,
  filtrarProductos,
  calcularTotal,
  contarComprados,
} from "./logic.js";
import { consultarProductos } from "./async.js";
import {
  elementos as el,
  mostrarMensaje,
  renderizar,
  indicarCarga,
} from "./ui.js";
const lista = crearLista();
function actualizar() {
  const productos = lista.obtener();
  const visibles = filtrarProductos(
    productos,
    el.buscar.value,
    el.estado.value,
  );
  renderizar({
    productos,
    visibles,
    total: calcularTotal(productos),
    totalVisible: calcularTotal(visibles),
    comprados: contarComprados(productos),
  });
}
el.form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  try {
    lista.agregar({
      nombre: el.nombre.value,
      precio: el.precio.value,
      cantidad: el.cantidad.value,
    });
    el.form.reset();
    actualizar();
    el.nombre.focus();
    mostrarMensaje(
      "Producto agregado.",
      "success",
    );
  } catch (error) {
    mostrarMensaje(error.message, "error");
  }
});
el.buscar.addEventListener("input", actualizar);
el.estado.addEventListener("change", actualizar);
el.lista.addEventListener("click", (evento) => {
  const control = evento.target.closest("[data-action]");
  if (!control) return;
  const id = Number(control.dataset.id);
  if (control.dataset.action === "delete") lista.eliminar(id);
  else lista.alternar(id);
  actualizar();
  mostrarMensaje("Lista actualizada.", "success");
});
el.cargar.addEventListener("click", async () => {
  indicarCarga(true);
  mostrarMensaje("Cargando productos…");
  try {
    const datos = await consultarProductos(el.fallo.checked);
    datos.forEach((producto) => lista.agregar(producto));
    actualizar();
    mostrarMensaje(
      "Productos cargados.",
      "success",
    );
  } catch (error) {
    mostrarMensaje(error.message, "error");
  } finally {
    indicarCarga(false);
  }
});
actualizar();
