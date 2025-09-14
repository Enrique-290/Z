// DINAMITA POS local demo
const LS = { productos:'dinamita_prod', clientes:'dinamita_cli', movs:'dinamita_movs', carrito:'dinamita_car' };
const $ = s=>document.querySelector(s), $$ = s=>document.querySelectorAll(s);
const fmt=n=>n.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtDate=d=>new Date(d).toLocaleDateString('es-MX'); const todayISO=()=>new Date().toISOString();
function read(k,d){ try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;} } function write(k,v){ localStorage.setItem(k,JSON.stringify(v)); }
function uid(){ return Math.random().toString(36).slice(2,7); } function addDaysISO(days){ const d=new Date();d.setDate(d.getDate()+days);return d.toISOString(); }

function ensureDemo(){ let prods=read(LS.productos,[]), clis=read(LS.clientes,[]), movs=read(LS.movs,[]);
  if(!prods.length){ prods=[
    {id:'p1', nombre:'Proteína whey 1kg', stock:8, min:1, precio:550, sku:'WHEY-1'},
    {id:'p2', nombre:'Guantes de gimnasio', stock:98, min:3, precio:199, sku:'GUAN-01'},
    {id:'p3', nombre:'Agua 1lt', stock:100, min:10, precio:14, sku:'AGUA-1'},
  ];}
  if(!clis.length){ clis=[
    {id:'c1', nombre:'Enrique velez', telefono:'646467753', plan:'Mensual', precio:550, inicio:addDaysISO(-1), fin:addDaysISO(30)},
    {id:'c2', nombre:'Juan Perez', telefono:'551234', plan:'Mensual', precio:550, inicio:addDaysISO(0), fin:addDaysISO(31)},
    {id:'c3', nombre:'Ana Gómez', telefono:'552222', plan:'Mensual', precio:550, inicio:addDaysISO(-15), fin:addDaysISO(-5)},
    {id:'c4', nombre:'Luis R', telefono:'553333', plan:'Semanal', precio:120, inicio:addDaysISO(-3), fin:addDaysISO(2)},
  ];}
  write(LS.productos,prods); write(LS.clientes,clis); write(LS.movs,movs); write(LS.carrito,[]);
}
function resetAll(){ localStorage.removeItem(LS.productos);localStorage.removeItem(LS.clientes);localStorage.removeItem(LS.movs);localStorage.removeItem(LS.carrito); location.reload(); }

// tabs
$$('.tab').forEach(b=>b.onclick=()=>{ $$('.tab').forEach(x=>x.classList.remove('active')); b.classList.add('active'); $$('.view').forEach(v=>v.classList.remove('show')); $('#'+b.dataset.tab).classList.add('show'); if(b.dataset.tab==='ventas') fillProductosSelect(); if(b.dataset.tab==='movs') renderMovs(); });

// CLIENTES
function estadoCliente(c){ const now=new Date(); const fin=c.fin?new Date(c.fin):null; if(!fin) return 'Vencido'; return fin>=now?'Activo':'Vencido'; }
function renderClientes(){
  const q=$('#qCliente').value.trim().toLowerCase(); const filtro=$('#fEstado').value; const cl=read(LS.clientes,[]);
  let list=cl.filter(c=>!q || c.nombre.toLowerCase().includes(q) || (c.telefono||'').includes(q));
  if(filtro==='activos') list=list.filter(c=>estadoCliente(c)==='Activo');
  if(filtro==='vencidos') list=list.filter(c=>estadoCliente(c)==='Vencido');
  const tb=$('#tblClientes tbody');
  tb.innerHTML=list.map(c=>`<tr>
    <td>${c.nombre}</td><td>${c.telefono||''}</td><td>${c.plan||'-'}</td>
    <td>${c.inicio?fmtDate(c.inicio):'-'} → ${c.fin?fmtDate(c.fin):'-'}</td>
    <td>${estadoCliente(c)==='Activo'?`<span class="status-ok">Activo</span>`:`<span class="status-bad">Vencido</span>`}</td>
    <td><button class="chip" onclick="openEditCliente('${c.id}')">Editar</button>
    <button class="chip warn" onclick="delCliente('${c.id}')">Borrar</button>
    <button class="chip" onclick="imprimirCredencial('${c.id}')">Credencial</button>
    <button class="chip" onclick="imprimirTicketMemb('${c.id}')">Ticket</button></td></tr>`).join('');
  const total=cl.length, act=cl.filter(c=>estadoCliente(c)==='Activo').length, ven=cl.filter(c=>estadoCliente(c)==='Vencido').length;
  $('#statsClientes').innerHTML=`<span class="badge">Total: ${total}</span><span class="badge">Activos: ${act}</span><span class="badge">Vencidos: ${ven}</span>`;
}
function openAddCliente(){ const m=$('#modal'), b=$('#modalBox'); b.innerHTML=`<h3>Agregar cliente</h3>
  <div class="form-grid">
    <input id="cNom" class="input full" placeholder="Nombre">
    <input id="cTel" class="input" placeholder="Teléfono">
    <select id="cPlan" class="input"><option>Mensual</option><option>Semanal</option><option>Visita</option></select>
    <input id="cPrecio" class="input" type="number" step="0.01" placeholder="Precio">
    <input id="cInicio" class="input" type="date"><input id="cFin" class="input" type="date">
  </div><div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="saveCliente()">Guardar</button></div>`; m.showModal(); }
function openEditCliente(id){ const c=read(LS.clientes,[]).find(x=>x.id===id); if(!c) return; const m=$('#modal'), b=$('#modalBox'); const i=d=>d?new Date(d).toISOString().slice(0,10):'';
  b.innerHTML=`<h3>Editar cliente</h3><div class="form-grid">
    <input id="cNom" class="input full" value="${c.nombre||''}"><input id="cTel" class="input" value="${c.telefono||''}">
    <select id="cPlan" class="input"><option ${c.plan==='Mensual'?'selected':''}>Mensual</option><option ${c.plan==='Semanal'?'selected':''}>Semanal</option><option ${c.plan==='Visita'?'selected':''}>Visita</option></select>
    <input id="cPrecio" class="input" type="number" step="0.01" value="${c.precio||0}"><input id="cInicio" class="input" type="date" value="${i(c.inicio)}"><input id="cFin" class="input" type="date" value="${i(c.fin)}">
  </div><div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="saveCliente('${id}')">Guardar</button></div>`; m.showModal(); }
function saveCliente(id){ const data={ nombre:$('#cNom').value.trim(), telefono:$('#cTel').value.trim(), plan:$('#cPlan').value, precio:parseFloat($('#cPrecio').value||0), inicio:$('#cInicio').value?new Date($('#cInicio').value).toISOString():null, fin:$('#cFin').value?new Date($('#cFin').value).toISOString():null };
  let list=read(LS.clientes,[]); if(id){const i=list.findIndex(x=>x.id===id); list[i]={...list[i],...data};} else {list.push({id:uid(),...data});} write(LS.clientes,list); closeModal(); renderClientes(); }
function delCliente(id){ if(!confirm('¿Borrar cliente?')) return; write(LS.clientes, read(LS.clientes,[]).filter(x=>x.id!==id)); renderClientes(); }
function imprimirCredencial(id){ const c=read(LS.clientes,[]).find(x=>x.id===id); if(!c) return; const w=window.open('','_blank'); const estado=estadoCliente(c)==='Activo'?'<span style="color:#0a0;font-weight:bold">Activo</span>':'<span style="color:#a00;font-weight:bold">Vencido</span>';
  w.document.write(`<div class="printable"><div class="box" style="width:90mm;margin:10mm auto"><div class="title">DINAMITA GYM</div>
    <div style="margin-top:6px"><div><b>Cliente:</b> ${c.nombre}</div><div><b>Plan:</b> ${c.plan||'-'} &nbsp; • &nbsp; <b>Precio:</b> $${fmt(c.precio||0)}</div>
    <div><b>Vigencia:</b> ${c.inicio?fmtDate(c.inicio):'-'} — ${c.fin?fmtDate(c.fin):'-'}</div><div>${estado}</div>
    <div style="margin-top:8mm;font-size:10px">Emitido: ${new Date().toLocaleString('es-MX')}</div></div></div></div>`); w.document.close(); w.focus(); }
function imprimirTicketMemb(id){ const c=read(LS.clientes,[]).find(x=>x.id===id); if(!c) return; const w=window.open('','_blank'); const estado=estadoCliente(c)==='Activo'?'ACTIVO':'VENCIDO';
  w.document.write(`<div class="printable" style="padding:8px"><div style="text-align:center;font-weight:bold">DINAMITA GYM</div><div style="text-align:center">Membresía / Cliente</div><hr>
    <div>Cliente: ${c.nombre}</div><div>Plan: ${c.plan}  •  Precio: $${fmt(c.precio||0)}</div><div>Vigencia: ${c.inicio?fmtDate(c.inicio):'-'}  -  ${c.fin?fmtDate(c.fin):'-'}</div>
    <div>Estado: <b>${estado}</b></div><hr><div style="text-align:center;margin-top:12px">Gracias por entrenar</div>
    <div style="text-align:center;font-size:12px">${new Date().toLocaleString('es-MX')}</div></div>`); w.document.close(); w.focus(); }

$('#btnExportClientesCSV')?.addEventListener('click', ()=>{ const cols=['id','nombre','telefono','plan','precio','inicio','fin','estado']; const cl=read(LS.clientes,[]);
  const rows=cl.map(c=>[c.id,c.nombre,c.telefono||'',c.plan||'',c.precio||0,c.inicio||'',c.fin||'',estadoCliente(c)]);
  const csv='\\ufeff'+[cols.join(';'),...rows.map(r=>r.join(';'))].join('\\r\\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download='clientes.csv'; a.click(); URL.revokeObjectURL(a.href); });
$('#btnExportClientesPDF')?.addEventListener('click', ()=>{ const cl=read(LS.clientes,[]); const w=window.open('','_blank');
  const rows=cl.map(c=>`<tr><td>${c.nombre}</td><td>${c.telefono||''}</td><td>${c.plan||''}</td><td>${c.inicio?fmtDate(c.inicio):'-'}: ${c.fin?fmtDate(c.fin):'-'}</td><td>${estadoCliente(c)}</td></tr>`).join('');
  w.document.write(`<div class="printable" style="padding:12px"><button onclick="window.print()">Imprimir</button><h3>DINAMITA GYM · Clientes</h3>
    <div style="font-size:12px">Emitido: ${new Date().toLocaleString('es-MX')}</div><table border="1" cellspacing="0" cellpadding="4" style="width:100%;margin-top:8px">
    <tr><th>Cliente</th><th>Contacto</th><th>Plan</th><th>Vigencia</th><th>Estado</th></tr>${rows}</table></div>`); w.document.close(); w.focus(); });

// INVENTARIO
function renderProductos(){ const list=read(LS.productos,[]);
  $('#tblProductos tbody').innerHTML=list.map(p=>`<tr><td>${p.nombre}</td><td>${p.stock}</td><td>${p.min}</td><td>$${fmt(p.precio)}</td><td>${p.sku}</td>
    <td><button class="chip" onclick="openEditProd('${p.id}')">Editar</button><button class="chip warn" onclick="delProd('${p.id}')">Borrar</button></td></tr>`).join(''); }
function openAddProd(){ const m=$('#modal'), b=$('#modalBox'); b.innerHTML=`<h3>Agregar producto</h3>
  <div class="form-grid"><input id="pNom" class="input full" placeholder="Ej. Proteína whey 1kg"><input id="pSKU" class="input" placeholder="Código o SKU">
  <input id="pPrecio" type="number" step="0.01" class="input" placeholder="Precio"><input id="pMin" type="number" class="input" placeholder="Stock mín."></div>
  <div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="saveProd()">Guardar</button></div>`; m.showModal(); }
function openEditProd(id){ const p=read(LS.productos,[]).find(x=>x.id===id); if(!p) return; const m=$('#modal'), b=$('#modalBox'); b.innerHTML=`<h3>Editar producto</h3>
  <div class="form-grid"><input id="pNom" class="input full" value="${p.nombre}"><input id="pSKU" class="input" value="${p.sku}"><input id="pPrecio" type="number" step="0.01" class="input" value="${p.precio}"><input id="pMin" type="number" class="input" value="${p.min}"></div>
  <div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="saveProd('${p.id}')">Guardar</button></div>`; m.showModal(); }
function saveProd(id){ const data={ nombre:$('#pNom').value.trim(), sku:$('#pSKU').value.trim(), precio:parseFloat($('#pPrecio').value||0), min:parseInt($('#pMin').value||0) };
  let list=read(LS.productos,[]); if(id){const i=list.findIndex(x=>x.id===id); list[i]={...list[i],...data};} else { list.push({id:uid(), stock:0, ...data}); } write(LS.productos,list); closeModal(); renderProductos(); fillProductosSelect(); }
function delProd(id){ if(!confirm('¿Borrar producto?')) return; write(LS.productos, read(LS.productos,[]).filter(x=>x.id!==id)); renderProductos(); fillProductosSelect(); }
$('#btnExportInvPDF')?.addEventListener('click', ()=>{ const list=read(LS.productos,[]); const w=window.open('','_blank'); const rows=list.map(p=>`<tr><td>${p.nombre}</td><td>${p.stock}</td><td>${p.min}</td><td>$${fmt(p.precio)}</td><td>${p.sku}</td></tr>`).join('');
  w.document.write(`<div class="printable" style="padding:12px"><button onclick="window.print()">Imprimir</button><h3>DINAMITA GYM · Inventario</h3>
  <table border="1" cellspacing="0" cellpadding="4" style="width:100%;margin-top:8px"><tr><th>Producto</th><th>Stock</th><th>Stock mín.</th><th>Precio</th><th>SKU</th></tr>${rows}</table></div>`); w.document.close(); w.focus(); });

// MOVIMIENTOS
function renderMovs(){ const list=read(LS.movs,[]);
  $('#tblMovs tbody').innerHTML=list.map(m=>`<tr><td>${new Date(m.fecha).toLocaleString('es-MX')}</td>
    <td>${(read(LS.productos,[]).find(p=>p.id===m.productoId)||{}).nombre||m.productoId}</td><td>${m.tipo}</td>
    <td>${m.cantidad>0? '+'+m.cantidad : m.cantidad}</td><td>${m.stock}</td><td>${m.nota||''}</td></tr>`).join('');
  const entradas=list.filter(x=>x.cantidad>0).reduce((a,b)=>a+b.cantidad,0); const salidas=list.filter(x=>x.cantidad<0).reduce((a,b)=>a+b.cantidad,0);
  $('#sumEntradas').textContent=`Entradas: ${entradas}`; $('#sumSalidas').textContent=`Salidas: ${Math.abs(salidas)}`; $('#sumNeto').textContent=`Neto: ${entradas+salidas}`;
}
function openNewMov(){ const prods=read(LS.productos,[]); const m=$('#modal'), b=$('#modalBox'); b.innerHTML=`<h3>Nuevo movimiento</h3>
  <div class="form-grid"><select id="mProd" class="input full">${prods.map(p=>`<option value="${p.id}">${p.nombre} — Stock: ${p.stock}</option>`).join('')}</select>
  <select id="mTipo" class="input"><option>Entrada</option><option>Venta</option><option>Salida</option></select>
  <input id="mCant" class="input" type="number" value="1"><input id="mNota" class="input full" placeholder="Nota / referencia (opcional)"></div>
  <div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="saveMov()">Guardar</button></div>`; m.showModal(); }
function saveMov(){ const id=$('#mProd').value, tipo=$('#mTipo').value; let cant=parseInt($('#mCant').value||0); if(['Venta','Salida'].includes(tipo)) cant=-Math.abs(cant);
  const nota=$('#mNota').value.trim(); const prods=read(LS.productos,[]); const p=prods.find(x=>x.id===id); if(!p) return; p.stock=Math.max(0, p.stock+cant); write(LS.productos,prods);
  const movs=read(LS.movs,[]); movs.unshift({id:uid(), fecha: todayISO(), productoId:id, tipo, cantidad:cant, stock:p.stock, nota}); write(LS.movs,movs);
  closeModal(); renderProductos(); renderMovs(); fillProductosSelect(); }
window.registrarMovimientoVentaDesdeTPV=function({productoId,cantidad,fechaISO,nota}){ const prods=read(LS.productos,[]); const p=prods.find(x=>x.id===productoId); if(!p) return;
  p.stock=Math.max(0, p.stock-Math.abs(cantidad||1)); write(LS.productos,prods); const movs=read(LS.movs,[]);
  movs.unshift({id:uid(), fecha:fechaISO||todayISO(), productoId, tipo:'Venta', cantidad:-Math.abs(cantidad||1), stock:p.stock, nota}); write(LS.movs,movs); alert('Movimientos guardados: 1'); }
$('#btnMovsCSV')?.addEventListener('click', ()=>{ const list=read(LS.movs,[]); const cols=['fecha','producto','tipo','cantidad','stock','nota'];
  const rows=list.map(m=>[new Date(m.fecha).toLocaleString('es-MX'), (read(LS.productos,[]).find(p=>p.id===m.productoId)||{}).nombre||m.productoId, m.tipo, m.cantidad, m.stock, m.nota||'' ]);
  const csv='\\ufeff'+[cols.join(';'),...rows.map(r=>r.join(';'))].join('\\r\\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download='movimientos.csv'; a.click(); URL.revokeObjectURL(a.href); });
$('#btnMovsPDF')?.addEventListener('click', ()=>{ const list=read(LS.movs,[]); const rows=list.map(m=>`<tr><td>${new Date(m.fecha).toLocaleString('es-MX')}</td>
    <td>${(read(LS.productos,[]).find(p=>p.id===m.productoId)||{}).nombre||m.productoId}</td><td>${m.tipo}</td><td>${m.cantidad>0? '+'+m.cantidad : m.cantidad}</td><td>${m.stock}</td><td>${m.nota||''}</td></tr>`).join('');
  const w=window.open('','_blank'); const entradas=list.filter(x=>x.cantidad>0).reduce((a,b)=>a+b.cantidad,0); const salidas=Math.abs(list.filter(x=>x.cantidad<0).reduce((a,b)=>a+b.cantidad,0)); const neto=entradas-salidas;
  w.document.write(`<div class="printable" style="padding:12px"><button onclick="window.print()">Imprimir</button><h3>DINAMITA GYM · Movimientos de Inventario</h3>
    <div class="box">Entradas: ${entradas} &nbsp; • &nbsp; Salidas: ${salidas} &nbsp; • &nbsp; Neto: ${neto}</div>
    <table border="1" cellspacing="0" cellpadding="4" style="width:100%;margin-top:8px"><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Qty</th><th>Stock resultante</th><th>Nota</th></tr>${rows}</table></div>`); w.document.close(); w.focus(); });

// VENTAS
function fillProductosSelect(){ const list=read(LS.productos,[]); const s=$('#selProdVenta'); s.innerHTML=list.map(p=>`<option value="${p.id}">${p.nombre} — Stock: ${p.stock}</option>`).join('');
  if(list.length){ const p=list[0]; $('#inpPrecioVenta').value=p.precio; $('#inpCantVenta').value=1; s.onchange=()=>{ const p=list.find(x=>x.id===s.value); if(p){ $('#inpPrecioVenta').value=p.precio; } }; } }
function renderCarrito(){ const car=read(LS.carrito,[]); $('#tblCarrito tbody').innerHTML=car.map((i,idx)=>`<tr><td>${i.nombre}</td><td>$${fmt(i.precio)}</td><td>${i.cant}</td><td>$${fmt(i.precio*i.cant)}</td><td><button class="chip warn" onclick="delItem(${idx})">Quitar</button></td></tr>`).join('');
  const total=car.reduce((a,b)=>a+b.precio*b.cant,0); $('#lblTotal').textContent='$'+fmt(total); }
function addCarrito(){ const id=$('#selProdVenta').value; const p=read(LS.productos,[]).find(x=>x.id===id); if(!p) return; const precio=parseFloat($('#inpPrecioVenta').value||p.precio); const cant=Math.max(1,parseInt($('#inpCantVenta').value||1));
  const car=read(LS.carrito,[]); car.push({productoId:id, nombre:p.nombre, precio, cant}); write(LS.carrito,car); renderCarrito(); }
function delItem(idx){ const car=read(LS.carrito,[]); car.splice(idx,1); write(LS.carrito,car); renderCarrito(); }
function cancelarVenta(){ write(LS.carrito,[]); renderCarrito(); }
function cobrar(){ const car=read(LS.carrito,[]); if(!car.length) return; const fechaISO=todayISO();
  car.forEach(i=> window.registrarMovimientoVentaDesdeTPV({productoId:i.productoId, cantidad:i.cant, fechaISO, nota:'TPV'}));
  const total=car.reduce((a,b)=>a+b.precio*b.cant,0); const folio=Math.floor(100000+Math.random()*900000); const w=window.open('','_blank');
  w.document.write(`<div class="printable" style="padding:8px"><button onclick="window.print()">Imprimir</button><div style="font-weight:bold">DINAMITA GYM</div>
    <div>${new Date(fechaISO).toLocaleString('es-MX')} · Folio ${folio}</div>
    <table border="0" cellspacing="0" cellpadding="4" style="width:100%;margin-top:8px"><tr><th align="left">Producto</th><th align="right">Qty</th><th align="right">Precio</th><th align="right">Subt</th></tr>
    ${car.map(i=>`<tr><td>${i.nombre}</td><td align="right">${i.cant}</td><td align="right">$${fmt(i.precio)}</td><td align="right">$${fmt(i.precio*i.cant)}</td></tr>`).join('')}
    <tr><td colspan="3" align="right"><b>Total</b></td><td align="right"><b>$${fmt(total)}</b></td></tr></table><div style="margin-top:12px;text-align:center">Gracias por su compra</div></div>`);
  w.document.close(); w.focus(); write(LS.carrito,[]); renderProductos(); renderMovs(); renderCarrito(); }

function closeModal(){ $('#modal').close(); }

// actions
$('#btnDemo').onclick=()=>{ ensureDemo(); renderAll(); alert('Datos demo cargados.'); };
$('#btnReset').onclick=()=> resetAll();
$('#btnAddCliente').onclick=openAddCliente; $('#btnBuscarClientes').onclick=renderClientes;
$('#btnAddProducto').onclick=openAddProd;
$('#btnNewMov').onclick=openNewMov;
$('#btnAddCarrito').onclick=addCarrito; $('#btnCancelarVenta').onclick=cancelarVenta; $('#btnCobrar').onclick=cobrar; $('#btnGoMovs').onclick=()=>{ document.querySelector('[data-tab="movs"]').click(); };

function renderAll(){ renderClientes(); renderProductos(); renderMovs(); fillProductosSelect(); renderCarrito(); }
ensureDemo(); renderAll();
