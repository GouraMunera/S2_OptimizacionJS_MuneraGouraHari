# Lista de compras: optimización y pruebas

**Estudiante:** Goura Hari Munera Hernández  
**Curso:** JavaScript Avanzado y Frameworks Frontend, semana 2

Aplicación existente que permite agregar, buscar, marcar y eliminar productos; calcula totales en colones y carga datos simulados. En esta actividad se optimiza su renderizado, la respuesta de búsqueda y la accesibilidad. No corresponde al proyecto separado de consumo de una API real.

Aplicación publicada: https://goura-s2-consulta-y-compras.namastecocoil.chatgpt.site/compras/  
Versión inicial publicada para comparación: https://goura-s2-consulta-y-compras.namastecocoil.chatgpt.site/antes/  
Repositorio original: https://github.com/GouraMunera/S1_MiniProyectoJS_MuneraGouraHari  
Estado base: e1131d38f0b492cc0bccd10493150ac7c799b200.

## Ejecutar
Extraer el ZIP y abrir index.html. También puede usarse Live Server. Para las pruebas: instalar Node.js y ejecutar `npm ci` y `npm test`. No se necesitan paquetes para usar la aplicación. No hay persistencia: la lista se borra al recargar.

## Estructura
src/main.js coordina eventos; src/logic.js administra el estado y cálculos; src/ui.js actualiza la interfaz; src/async.js conserva la carga simulada. Cada archivo encierra sus variables y expone las funciones necesarias a través de Compras. index.html carga los cuatro scripts con defer, sin un bundle adicional que pudiera quedar desactualizado.

## Antes y después
En GitHub, la rama antes conserva la aplicación original y main contiene la versión optimizada. La carpeta evidencias/antes permite ejecutar el código original sin cambiar de rama. El repositorio original de semana 1 no se modificó.

Comparación: https://github.com/GouraMunera/S2_OptimizacionJS_MuneraGouraHari/compare/antes...main

Mejoras: filas identificadas por ID para conservar nodos y foco; resumen total/comprados en una sola reducción; espera de 150 ms al buscar para agrupar pulsaciones; referencias estables para el DOM; campo inválido identificado con aria-invalid, aria-describedby y foco; foco vecino al eliminar; reparación del selector CSS del mensaje; separación en módulos ejecutables sin bundle duplicado.

## Evidencias
- evidencias/pruebas.log: ocho pruebas aprobadas.
- evidencias/metricas-dom.json: en un cambio de comprado con 200 filas visibles, la versión inicial crea 200 filas y la final crea 0, manteniendo las 200 filas.
- evidencias/capturas/: comparación y validación visible.

La métrica cuenta creación de elementos li mediante jsdom 26.1.0; no mide pintura, tiempos de red, Core Web Vitals ni velocidad en producción. La búsqueda tiene una espera intencional de 150 ms. Se verificaron también agregar, total de ₡3000 y marcado en Chrome. El informe Word reúne el diagnóstico, la priorización, las pruebas y la verificación del despliegue.

## Repositorio
https://github.com/GouraMunera/S2_OptimizacionJS_MuneraGouraHari

Los commits de publicación separan el estado inicial, la optimización y las pruebas con sus evidencias. El ZIP conserva también las etiquetas locales s2-antes, s2-refactor y s2-despues.
