const moneda = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  maximumFractionDigits: 2,
});
export const formatoMoneda = (valor) => moneda.format(valor);
export const elementos = {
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
export function mostrarMensaje(texto, tipo = "info") {
  const mensaje = document.querySelector("#message");
  mensaje.textContent = texto;
  mensaje.dataset.type = tipo;
}
// Crea una fila sin interpretar el nombre como HTML.
export function crearFila(producto) {
  const li = document.createElement("li");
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
export function renderizar({
  productos,
  visibles,
  total,
  totalVisible,
  comprados,
}) {
  elementos.lista.replaceChildren(...visibles.map(crearFila));
  document.querySelector("#total").textContent = formatoMoneda(total);
  document.querySelector("#visible-total").textContent =
    formatoMoneda(totalVisible);
  document.querySelector("#pending").textContent = productos.length - comprados;
  document.querySelector("#done").textContent = comprados;
  document.querySelector("#count").textContent = `${visibles.length} productos`;
  const vacio = document.querySelector("#empty");
  vacio.hidden = visibles.length > 0;
  vacio.textContent = productos.length
    ? "No se encontraron productos."
    : "No hay productos en la lista.";
}
export function indicarCarga(cargando) {
  elementos.cargar.disabled = cargando;
  elementos.cargar.textContent = cargando ? "Cargando…" : "Cargar productos";
  elementos.cargar.setAttribute("aria-busy", String(cargando));
}
