(function (app) {
  // Los métodos conservan acceso a la lista privada (closure).
  function crearLista() {
    let productos = [];
    let siguienteId = 1;
    return {
      obtener: () => productos.map((producto) => ({ ...producto })),
      agregar(datos) {
        const valido = validarProducto(datos);
        productos = [
          ...productos,
          { ...valido, id: siguienteId++, comprado: false },
        ];
      },
      alternar(id) {
        productos = productos.map((p) =>
          p.id === id ? { ...p, comprado: !p.comprado } : p,
        );
      },
      eliminar(id) {
        productos = productos.filter((p) => p.id !== id);
      },
    };
  }

  function validarProducto({ nombre, precio, cantidad }) {
    const limpio = String(nombre ?? "").trim();
    if (limpio.length < 2 || limpio.length > 60)
      throw new Error("El nombre debe tener entre 2 y 60 caracteres.");
    const valor = Number(precio);
    const unidades = Number(cantidad);
    if (!Number.isFinite(valor) || valor <= 0 || valor > 10000000)
      throw new Error(
        "Ingresá un precio mayor que cero y de hasta ₡10.000.000.",
      );
    if (!Number.isInteger(unidades) || unidades < 1 || unidades > 999)
      throw new Error("La cantidad debe ser un número entero entre 1 y 999.");
    return { nombre: limpio, precio: valor, cantidad: unidades };
  }

  // Recibe una función para filtrar la lista.
  const seleccionar = (productos, condicion) => productos.filter(condicion);
  function filtrarProductos(productos, texto = "", estado = "all") {
    const busqueda = texto.trim().toLocaleLowerCase("es");
    return seleccionar(
      productos,
      (p) =>
        p.nombre.toLocaleLowerCase("es").includes(busqueda) &&
        (estado === "all" || (estado === "done" ? p.comprado : !p.comprado)),
    );
  }
  const calcularTotal = (productos) =>
    productos.reduce((suma, p) => suma + p.precio * p.cantidad, 0);
  const contarComprados = (productos) =>
    seleccionar(productos, (p) => p.comprado).length;

  function resumirProductos(productos) {
    return productos.reduce(
      (r, p) => ({
        total: r.total + p.precio * p.cantidad,
        comprados: r.comprados + Number(p.comprado),
      }),
      { total: 0, comprados: 0 },
    );
  }

  app.logic = {
    crearLista,
    validarProducto,
    filtrarProductos,
    calcularTotal,
    contarComprados,
    resumirProductos,
  };
})((globalThis.Compras = globalThis.Compras || {}));
