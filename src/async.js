(function (app) {
  // API simulada: resuelve o rechaza conscientemente una promesa.
  function consultarProductos(simularError = false) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (simularError) {
          reject(
            new Error(
              "No se pudo conectar. Desmarcá la simulación de error y volvé a intentar.",
            ),
          );
          return;
        }
        resolve([
          { nombre: "Arroz integral", precio: 1800, cantidad: 1 },
          { nombre: "Manzanas", precio: 500, cantidad: 4 },
          { nombre: "Yogurt natural", precio: 1600, cantidad: 2 },
        ]);
      }, 800);
    });
  }

  app.api = { consultarProductos };
})((globalThis.Compras = globalThis.Compras || {}));
