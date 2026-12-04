const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
function iniciar(carpeta=root){
 const dom=new JSDOM(fs.readFileSync(path.join(carpeta,'index.html'),'utf8'),{runScripts:'outside-only',url:'http://localhost/'});
 const w=dom.window;
 if(carpeta===root){for(const f of ['logic','async','ui','main'])w.eval(fs.readFileSync(path.join(carpeta,'src',f+'.js'),'utf8'));}
 else w.eval(fs.readFileSync(path.join(carpeta,'assets/js/app.js'),'utf8'));
 return dom;
}
function agregar(w,nombre='Arroz',precio='1500',cantidad='2'){
 const d=w.document;d.getElementById('name').value=nombre;d.getElementById('price').value=precio;d.getElementById('quantity').value=cantidad;
 d.getElementById('product-form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
}
const esperar=ms=>new Promise(r=>setTimeout(r,ms));
test('Agregar, calcular, marcar y quitar conserva la funcionalidad',()=>{
 const dom=iniciar(),w=dom.window,d=w.document;agregar(w);
 assert.equal(d.querySelectorAll('.product').length,1);
 assert.match(d.getElementById('total').textContent,/3[.\s\u00a0]000/);
 d.querySelector('.product input').click();assert.equal(d.getElementById('done').textContent,'1');
 d.querySelector('.product button').click();assert.equal(d.querySelectorAll('.product').length,0);assert.equal(d.activeElement.id,'name');dom.window.close();
});
test('El cambio de comprado conserva la fila y el foco',()=>{
 const dom=iniciar(),w=dom.window;agregar(w);const fila=w.document.querySelector('.product'),check=fila.querySelector('input');check.focus();check.click();
 assert.strictEqual(w.document.querySelector('.product'),fila);assert.strictEqual(w.document.activeElement,check);dom.window.close();
});
test('Errores con campo marcado, descripción y foco',()=>{
 const dom=iniciar(),w=dom.window;agregar(w,'','1500','1');const campo=w.document.getElementById('name');
 assert.equal(campo.getAttribute('aria-invalid'),'true');assert.equal(campo.getAttribute('aria-describedby'),'message');assert.strictEqual(w.document.activeElement,campo);
 agregar(w);assert.equal(campo.hasAttribute('aria-invalid'),false);dom.window.close();
});
test('Filtrar y buscar tras la espera muestra los productos esperados',async()=>{
 const dom=iniciar(),w=dom.window,d=w.document;agregar(w,'Arroz');agregar(w,'Frijoles');
 d.getElementById('search').value='Frijoles';d.getElementById('search').dispatchEvent(new w.Event('input'));await esperar(200);
 assert.equal(d.querySelectorAll('.product').length,1);assert.match(d.getElementById('products').textContent,/Frijoles/);dom.window.close();
});
test('Carga y rechazo controlado recuperan el botón sin perder productos',async()=>{
 const dom=iniciar(),w=dom.window,d=w.document;d.getElementById('load').click();assert.equal(d.getElementById('load').disabled,true);await esperar(850);
 assert.equal(d.querySelectorAll('.product').length,3);assert.equal(d.getElementById('load').disabled,false);
 d.getElementById('simulate-error').checked=true;d.getElementById('load').click();await esperar(850);
 assert.equal(d.getElementById('message').dataset.type,'error');assert.equal(d.querySelectorAll('.product').length,3);assert.equal(d.getElementById('load').disabled,false);dom.window.close();
});
test('Estado privado, copia e independencia de registros',()=>{
 const dom=iniciar(),w=dom.window;const a=w.Compras.logic.crearLista(),b=w.Compras.logic.crearLista();a.agregar({nombre:'Arroz',precio:10,cantidad:1});const copia=a.obtener();copia[0].precio=0;assert.equal(a.obtener()[0].precio,10);assert.equal(b.obtener().length,0);dom.window.close();
});
test('Nombre ingresado se muestra como texto, sin generar etiquetas HTML',()=>{
 const dom=iniciar();agregar(dom.window,'<img src=x onerror=alert(1)>');assert.equal(dom.window.document.querySelectorAll('#products img').length,0);dom.window.close();
});
test('Comparación reproducible: actualización de 200 filas visibles',()=>{
 const resultados={};
 for(const version of ['antes','despues']){
  const carpeta=version==='antes'?path.join(root,'evidencias/antes'):root;
  const dom=iniciar(carpeta),w=dom.window,d=w.document;
  // Se prueba el renderizador real con el mismo arreglo en ambas versiones.
  let render;
  if(version==='antes'){
   let codigo=fs.readFileSync(path.join(carpeta,'src/ui.js'),'utf8').replace(/export /g,'');
   w.eval('(function(){'+codigo+';window.RenderBase=renderizar;})();');render=w.RenderBase;
  }else render=w.Compras.ui.renderizar;
  const datos=Array.from({length:200},(_,i)=>({id:i+1,nombre:'Producto '+i,precio:100,cantidad:1,comprado:false}));
  const opciones={productos:datos,visibles:datos,total:20000,totalVisible:20000,comprados:0};render(opciones);
  let nuevas=0;const crear=d.createElement.bind(d);d.createElement=function(nombre,...args){if(nombre.toLowerCase()==='li')nuevas++;return crear(nombre,...args);};
  const cambio=datos.map((p,i)=>i===0?{...p,comprado:true}:p);
  render({...opciones,productos:cambio,visibles:cambio,comprados:1});resultados[version]={filasNuevas:nuevas,filasVisibles:d.querySelectorAll('#products li').length};dom.window.close();
 }
 assert.equal(resultados.antes.filasNuevas,200);assert.equal(resultados.despues.filasNuevas,0);
 assert.equal(resultados.despues.filasVisibles,200);
 fs.mkdirSync(path.join(root,'evidencias'),{recursive:true});fs.writeFileSync(path.join(root,'evidencias/metricas-dom.json'),JSON.stringify({escenario:'Cambiar comprado en 1 de 200 productos visibles; jsdom 26.1.0; no mide pintura ni tiempo de navegador',...resultados},null,2));
 console.log('MÉTRICA DOM: antes=200 filas nuevas; después=0; mismas 200 filas visibles.');
});
