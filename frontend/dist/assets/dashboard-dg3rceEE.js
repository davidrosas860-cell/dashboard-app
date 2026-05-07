import"./style-9LrPE5DE.js";document.addEventListener("DOMContentLoaded",()=>{const g=localStorage.getItem("token"),v=localStorage.getItem("user");if(!g||!v){window.location.href="/";return}const f=JSON.parse(v);document.getElementById("userEmail").textContent=f.email,document.getElementById("userAvatar").textContent=f.email.charAt(0).toUpperCase(),document.getElementById("logoutBtn").addEventListener("click",()=>{localStorage.removeItem("token"),localStorage.removeItem("user"),window.location.href="/"});const c="/api",l={"Content-Type":"application/json",Authorization:`Bearer ${g}`};let i={categorias:[],productos:[],clientes:[],pedidos:[]};async function m(o){try{const t=await fetch(`${c}/${o}`,{headers:l});if(!t.ok)throw new Error("Error de autenticación");return await t.json()}catch(t){return console.error(t),t.message.includes("autenticación")&&(localStorage.removeItem("token"),window.location.href="/"),[]}}async function s(){var t;i.categorias=await m("categorias"),i.categorias=i.categorias.map(e=>({id:e.id,nombre:e.nombre,desc:e.descripcion})),i.productos=await m("productos"),i.clientes=await m("clientes"),i.clientes=i.clientes.map(e=>({id:e.id,nombre:e.nombre,email:e.email,tel:e.telefono})),i.pedidos=await m("pedidos"),i.pedidos=i.pedidos.map(e=>({id:e.id,cliente_id:e.cliente_id,fecha:new Date(e.fecha).toISOString().split("T")[0],total:parseFloat(e.total),estado:e.estado||"Pendiente"}));const o=((t=document.querySelector(".nav-links a.active"))==null?void 0:t.dataset.view)||"home";h(o)}async function E(o,t){await fetch(`${c}/${o}/${t}`,{method:"DELETE",headers:l})}async function u(o,t){return await(await fetch(`${c}/${o}`,{method:"POST",headers:l,body:JSON.stringify(t)})).json()}async function b(o,t,e){await fetch(`${c}/${o}/${t}`,{method:"PUT",headers:l,body:JSON.stringify(e)})}const w=o=>new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(o);window.deleteItem=async function(o,t){confirm("¿Estás seguro de que deseas eliminar este registro de MySQL?")&&(await E(o,t),await s())},window.editItem=async function(o,t){const e=i[o].find(a=>a.id===t);if(e){if(o==="categorias"){const a=prompt("Modificar Nombre:",e.nombre)||e.nombre,n=prompt("Modificar Descripción:",e.desc)||e.desc;await b("categorias",t,{nombre:a,desc:n})}else if(o==="productos"){const a=prompt("Modificar Nombre:",e.nombre)||e.nombre,n=parseFloat(prompt("Modificar Precio:",e.precio))||e.precio,d=parseInt(prompt("Modificar Stock:",e.stock));await b("productos",t,{nombre:a,precio:n,stock:isNaN(d)?e.stock:d})}else if(o==="clientes"){const a=prompt("Modificar Nombre:",e.nombre)||e.nombre,n=prompt("Modificar Email:",e.email)||e.email,d=prompt("Modificar Teléfono:",e.tel)||e.tel;await b("clientes",t,{nombre:a,email:n,tel:d})}else if(o==="pedidos"){const a=prompt("Modificar Estado (Pendiente / Procesando / Completado):",e.estado)||e.estado,n=parseFloat(prompt("Modificar Total:",e.total))||e.total;await b("pedidos",t,{estado:a,total:n})}await s()}};const r=document.getElementById("mainContent"),$=document.querySelectorAll(".nav-links a");function h(o){switch($.forEach(t=>{t.classList.remove("active"),t.dataset.view===o&&t.classList.add("active")}),r.innerHTML="",o){case"home":y();break;case"categorias":I();break;case"productos":k();break;case"clientes":C();break;case"pedidos":P();break;default:y()}}$.forEach(o=>{o.addEventListener("click",t=>{t.preventDefault(),h(t.target.dataset.view)})});function y(){r.innerHTML=`
            <div class="view-header">
                <h1 class="view-title">Resumen General</h1>
            </div>
            <div class="grid-cards">
                <div class="stat-card blue" data-target="categorias">
                    <div class="card-title">Categorías Totales</div>
                    <div class="card-value">${i.categorias.length}</div>
                    <button class="btn-card">Gestionar Categorías</button>
                </div>
                <div class="stat-card green" data-target="productos">
                    <div class="card-title">Productos en Stock</div>
                    <div class="card-value">${i.productos.length}</div>
                    <button class="btn-card">Ver Inventario</button>
                </div>
                <div class="stat-card yellow" data-target="clientes">
                    <div class="card-title">Clientes Registrados</div>
                    <div class="card-value">${i.clientes.length}</div>
                    <button class="btn-card">Directorio de Clientes</button>
                </div>
                <div class="stat-card red" data-target="pedidos">
                    <div class="card-title">Pedidos Activos</div>
                    <div class="card-value">${i.pedidos.length}</div>
                    <button class="btn-card">Historial de Ventas</button>
                </div>
            </div>
        `,document.querySelectorAll(".stat-card").forEach(o=>{o.addEventListener("click",()=>h(o.dataset.target))})}function I(){const o=i.categorias.map(t=>`
            <tr>
                <td><strong>#${t.id}</strong></td>
                <td><strong>${t.nombre}</strong></td>
                <td>${t.desc||""}</td>
                <td>
                    <button class="btn-action edit" onclick="window.editItem('categorias', ${t.id})" title="Editar">✏️</button>
                    <button class="btn-action delete" onclick="window.deleteItem('categorias', ${t.id})" title="Eliminar">🗑️</button>
                </td>
            </tr>
        `).join("");r.innerHTML=`
            <div class="view-header">
                <h1 class="view-title">Categorías</h1>
                <button class="btn-primary" id="btnAddCat">+ Nueva Categoría</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Nombre de Categoría</th><th>Descripción</th><th>Acciones</th></tr></thead>
                    <tbody>${o}</tbody>
                </table>
            </div>
        `,document.getElementById("btnAddCat").addEventListener("click",async()=>{const t=prompt("Nombre de la nueva categoría:");if(t){const e=prompt("Descripción rápida:")||"";await u("categorias",{nombre:t,desc:e}),await s()}})}function k(){const o=i.productos.map(t=>{var d;const e=((d=i.categorias.find(p=>p.id===t.categoria_id))==null?void 0:d.nombre)||"Sin Categoría",a=t.stock||0,n=a>10?'<span class="badge success">En Stock</span>':a>0?'<span class="badge warning">Stock Bajo</span>':'<span class="badge red">Agotado</span>';return`
                <tr>
                    <td><strong>#${t.id}</strong></td>
                    <td><strong>${t.nombre}</strong></td>
                    <td>${e}</td>
                    <td>${w(t.precio)}</td>
                    <td>${a} unids. &nbsp; ${n}</td>
                    <td>
                        <button class="btn-action edit" onclick="window.editItem('productos', ${t.id})" title="Editar">✏️</button>
                        <button class="btn-action delete" onclick="window.deleteItem('productos', ${t.id})" title="Eliminar">🗑️</button>
                    </td>
                </tr>
            `}).join("");r.innerHTML=`
            <div class="view-header">
                <h1 class="view-title">Inventario de Productos</h1>
                <button class="btn-primary" id="btnAddProd">+ Nuevo Producto</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Producto</th><th>Categoría</th><th>Precio Unitario</th><th>Disponibilidad</th><th>Acciones</th></tr></thead>
                    <tbody>${o}</tbody>
                </table>
            </div>
        `,document.getElementById("btnAddProd").addEventListener("click",async()=>{const t=prompt("Nombre del nuevo producto:");if(t){const e=parseFloat(prompt("Precio:"))||0,a=parseInt(prompt("Cantidad en stock:"))||0;let n=i.categorias.map(p=>`[ID: ${p.id}] ${p.nombre}`).join("\\n");const d=parseInt(prompt(`ID de Categoría:\\n${n}`))||null;await u("productos",{nombre:t,precio:e,stock:a,categoria_id:d}),await s()}})}function C(){const o=i.clientes.map(t=>`
            <tr>
                <td><strong>#${t.id}</strong></td>
                <td><strong>${t.nombre}</strong></td>
                <td><a href="mailto:${t.email}">${t.email||""}</a></td>
                <td>${t.tel||""}</td>
                <td>
                    <button class="btn-action edit" onclick="window.editItem('clientes', ${t.id})" title="Editar">✏️</button>
                    <button class="btn-action delete" onclick="window.deleteItem('clientes', ${t.id})" title="Eliminar">🗑️</button>
                </td>
            </tr>
        `).join("");r.innerHTML=`
            <div class="view-header">
                <h1 class="view-title">Directorio de Clientes</h1>
                <button class="btn-primary" id="btnAddCli">+ Registrar Cliente</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Razón Social / Nombre</th><th>Correo Electrónico</th><th>Teléfono</th><th>Acciones</th></tr></thead>
                    <tbody>${o}</tbody>
                </table>
            </div>
        `,document.getElementById("btnAddCli").addEventListener("click",async()=>{const t=prompt("Nombre completo o Razón Social del cliente:");if(t){const e=prompt("Correo electrónico:")||"",a=prompt("Teléfono:")||"";await u("clientes",{nombre:t,email:e,tel:a}),await s()}})}function P(){const o=i.pedidos.map(t=>{var n;const e=((n=i.clientes.find(d=>d.id===t.cliente_id))==null?void 0:n.nombre)||"Desconocido";let a="info";return t.estado==="Completado"&&(a="success"),t.estado==="Pendiente"&&(a="warning"),`
                <tr>
                    <td><strong>#ORD-${t.id}</strong></td>
                    <td>${e}</td>
                    <td>${t.fecha}</td>
                    <td><span class="badge ${a}">${t.estado}</span></td>
                    <td><strong>${w(t.total)}</strong></td>
                    <td>
                        <button class="btn-action edit" onclick="window.editItem('pedidos', ${t.id})" title="Editar">✏️</button>
                        <button class="btn-action delete" onclick="window.deleteItem('pedidos', ${t.id})" title="Eliminar">🗑️</button>
                    </td>
                </tr>
            `}).join("");r.innerHTML=`
            <div class="view-header">
                <h1 class="view-title">Órdenes y Pedidos</h1>
                <button class="btn-primary" id="btnAddPed">+ Crear Orden</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>Orden ID</th><th>Cliente Facturación</th><th>Fecha Emisión</th><th>Estado</th><th>Total a Pagar</th><th>Acciones</th></tr></thead>
                    <tbody>${o}</tbody>
                </table>
            </div>
        `,document.getElementById("btnAddPed").addEventListener("click",async()=>{let t=i.clientes.map(a=>`[ID: ${a.id}] ${a.nombre}`).join("\\n");const e=parseInt(prompt(`Por favor, indica el ID del cliente a facturar:\\n${t}`));if(e&&i.clientes.find(a=>a.id===e)){const a=parseFloat(prompt("Total a Pagar del pedido:"))||0,n=prompt("Estado del Pedido (Pendiente / Procesando / Completado):")||"Pendiente",d=new Date().toISOString().split("T")[0];await u("pedidos",{cliente_id:e,fecha:d,total:a,estado:n}),await s()}else e&&alert("ID de Cliente no válido.")})}s()});
