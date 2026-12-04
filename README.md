# Lista de compras

**Estudiante:** Goura Hari Munera Hernández  
**Universidad:** Fidélitas

## Descripción
Aplicación creada con HTML, CSS y JavaScript puro para organizar una compra y calcular su costo. Permite agregar productos con precio y cantidad, buscar, marcar como comprados y eliminar. El total superior incluye toda la lista; el inferior suma los productos del filtro actual. Los datos se borran al recargar.

## Ejecución
Extraer el ZIP completo y abrir index.html con doble clic. No requiere instalar paquetes ni conectarse a internet.

## Estructura
- index.html: estructura de la página.
- assets/css/style.css: estilos.
- src/main.js: punto de entrada; coordina los eventos.
- src/ui.js: muestra los productos, totales y mensajes.
- src/logic.js: estado de la lista, validaciones, filtros y cálculos.
- src/async.js: consulta simulada de productos.
- assets/js/app.js: reúne los módulos para abrir la aplicación directamente. Si se modifica src/, se regenera con `npm install` y `npm run build` (requiere Node.js).

## Closure
En logic.js, crearLista mantiene productos y siguienteId como variables privadas. Los métodos que devuelve conservan acceso a ellas. Se eligió este closure para controlar las modificaciones del estado; obtener entrega copias.

## Funciones de orden superior
seleccionar recibe una función como condición de filtrado. map crea copias, cambia el estado de un producto y transforma productos en filas. filter selecciona o elimina productos. reduce calcula la suma de precio por cantidad, comenzando en cero.

## Asincronía
consultarProductos, en async.js, devuelve una promesa que espera 800 ms. Usa resolve para entregar tres productos o reject para simular un fallo. En main.js, una función async usa await para esperar los datos. La simulación permite probar ambos resultados sin depender de internet.

## Manejo de errores
try/catch maneja entradas inválidas y errores de carga. Se exige nombre de 2 a 60 caracteres, precio mayor que cero y hasta 10 millones, y cantidad entera de 1 a 999. Los mensajes de éxito y error aparecen en pantalla. finally habilita el botón cuando termina la consulta.

## Flujo del programa
El formulario envía los datos a main.js. logic.js valida y actualiza la lista. Después se aplican filtros y se calculan los totales; ui.js muestra el resultado. Para cargar ejemplos, primero se espera la promesa de async.js. Los archivos se separaron por responsabilidad para facilitar su mantenimiento y reutilizar funciones.
