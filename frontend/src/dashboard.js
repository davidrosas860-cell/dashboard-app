document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
        window.location.href = '/'; 
        return;
    }

    const user = JSON.parse(userStr);
    document.getElementById('userEmail').textContent = user.email;
    document.getElementById('userAvatar').textContent = user.email.charAt(0).toUpperCase();

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    });

    const API_URL = '/api';
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    // Objeto local para guardar caché de la base de datos
    let db = {
        categorias: [],
        productos: [],
        clientes: [],
        pedidos: []
    };

    // --- CARGAR DATOS REALES DE MYSQL ---
    async function fetchData(endpoint) {
        try {
            const res = await fetch(`${API_URL}/${endpoint}`, { headers });
            if (!res.ok) throw new Error('Error de autenticación');
            return await res.json();
        } catch (e) {
            console.error(e);
            if (e.message.includes('autenticación')) {
                localStorage.removeItem('token');
                window.location.href = '/';
            }
            return [];
        }
    }

    async function loadAllData() {
        db.categorias = await fetchData('categorias');
        db.categorias = db.categorias.map(c => ({ id: c.id, nombre: c.nombre, desc: c.descripcion }));
        
        db.productos = await fetchData('productos');
        db.clientes = await fetchData('clientes');
        db.clientes = db.clientes.map(c => ({ id: c.id, nombre: c.nombre, email: c.email, tel: c.telefono }));

        db.pedidos = await fetchData('pedidos');
        db.pedidos = db.pedidos.map(p => ({
            id: p.id,
            cliente_id: p.cliente_id,
            fecha: new Date(p.fecha).toISOString().split('T')[0],
            total: parseFloat(p.total),
            estado: p.estado || 'Pendiente'
        }));

        const currentView = document.querySelector('.nav-links a.active')?.dataset.view || 'home';
        navigateTo(currentView);
    }

    // --- FUNCIONES API CRUD ---
    async function apiDelete(endpoint, id) {
        await fetch(`${API_URL}/${endpoint}/${id}`, { method: 'DELETE', headers });
    }
    async function apiPost(endpoint, data) {
        const res = await fetch(`${API_URL}/${endpoint}`, { method: 'POST', headers, body: JSON.stringify(data) });
        return await res.json();
    }
    async function apiPut(endpoint, id, data) {
        await fetch(`${API_URL}/${endpoint}/${id}`, { method: 'PUT', headers, body: JSON.stringify(data) });
    }

    const formatCOP = (valor) => {
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
    };

    // --- LÓGICA DE ELIMINAR Y EDITAR (Conexión Real) ---
    window.deleteItem = async function(type, id) {
        if(confirm('¿Estás seguro de que deseas eliminar este registro de MySQL?')) {
            await apiDelete(type, id);
            await loadAllData();
        }
    };

    window.editItem = async function(type, id) {
        const item = db[type].find(i => i.id === id);
        if(!item) return;

        if(type === 'categorias') {
            const nombre = prompt('Modificar Nombre:', item.nombre) || item.nombre;
            const desc = prompt('Modificar Descripción:', item.desc) || item.desc;
            await apiPut('categorias', id, { nombre, desc });
        } else if (type === 'productos') {
            const nombre = prompt('Modificar Nombre:', item.nombre) || item.nombre;
            const precio = parseFloat(prompt('Modificar Precio:', item.precio)) || item.precio;
            const stock = parseInt(prompt('Modificar Stock:', item.stock));
            await apiPut('productos', id, { nombre, precio, stock: !isNaN(stock) ? stock : item.stock });
        } else if (type === 'clientes') {
            const nombre = prompt('Modificar Nombre:', item.nombre) || item.nombre;
            const email = prompt('Modificar Email:', item.email) || item.email;
            const tel = prompt('Modificar Teléfono:', item.tel) || item.tel;
            await apiPut('clientes', id, { nombre, email, tel });
        } else if (type === 'pedidos') {
            const estado = prompt('Modificar Estado (Pendiente / Procesando / Completado):', item.estado) || item.estado;
            const total = parseFloat(prompt('Modificar Total:', item.total)) || item.total;
            await apiPut('pedidos', id, { estado, total });
        }
        await loadAllData();
    };

    // --- SPA ROUTING ---
    const mainContent = document.getElementById('mainContent');
    const navLinks = document.querySelectorAll('.nav-links a');

    function navigateTo(viewId) {
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.view === viewId) link.classList.add('active');
        });
        mainContent.innerHTML = '';
        switch (viewId) {
            case 'home': renderHome(); break;
            case 'categorias': renderCategorias(); break;
            case 'productos': renderProductos(); break;
            case 'clientes': renderClientes(); break;
            case 'pedidos': renderPedidos(); break;
            default: renderHome();
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(e.target.dataset.view);
        });
    });

    // --- FUNCIONES DE RENDERIZADO ---

    function renderHome() {
        mainContent.innerHTML = `
            <div class="view-header">
                <h1 class="view-title">Resumen General</h1>
            </div>
            <div class="grid-cards">
                <div class="stat-card blue" data-target="categorias">
                    <div class="card-title">Categorías Totales</div>
                    <div class="card-value">${db.categorias.length}</div>
                    <button class="btn-card">Gestionar Categorías</button>
                </div>
                <div class="stat-card green" data-target="productos">
                    <div class="card-title">Productos en Stock</div>
                    <div class="card-value">${db.productos.length}</div>
                    <button class="btn-card">Ver Inventario</button>
                </div>
                <div class="stat-card yellow" data-target="clientes">
                    <div class="card-title">Clientes Registrados</div>
                    <div class="card-value">${db.clientes.length}</div>
                    <button class="btn-card">Directorio de Clientes</button>
                </div>
                <div class="stat-card red" data-target="pedidos">
                    <div class="card-title">Pedidos Activos</div>
                    <div class="card-value">${db.pedidos.length}</div>
                    <button class="btn-card">Historial de Ventas</button>
                </div>
            </div>
        `;
        document.querySelectorAll('.stat-card').forEach(card => {
            card.addEventListener('click', () => navigateTo(card.dataset.target));
        });
    }

    function renderCategorias() {
        const trs = db.categorias.map(c => `
            <tr>
                <td><strong>#${c.id}</strong></td>
                <td><strong>${c.nombre}</strong></td>
                <td>${c.desc || ''}</td>
                <td>
                    <button class="btn-action edit" onclick="window.editItem('categorias', ${c.id})" title="Editar">✏️</button>
                    <button class="btn-action delete" onclick="window.deleteItem('categorias', ${c.id})" title="Eliminar">🗑️</button>
                </td>
            </tr>
        `).join('');

        mainContent.innerHTML = `
            <div class="view-header">
                <h1 class="view-title">Categorías</h1>
                <button class="btn-primary" id="btnAddCat">+ Nueva Categoría</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Nombre de Categoría</th><th>Descripción</th><th>Acciones</th></tr></thead>
                    <tbody>${trs}</tbody>
                </table>
            </div>
        `;
        
        document.getElementById('btnAddCat').addEventListener('click', async () => {
            const nombre = prompt('Nombre de la nueva categoría:');
            if(nombre) {
                const desc = prompt('Descripción rápida:') || '';
                await apiPost('categorias', { nombre, desc });
                await loadAllData();
            }
        });
    }

    function renderProductos() {
        const trs = db.productos.map(p => {
            const cat = db.categorias.find(c => c.id === p.categoria_id)?.nombre || 'Sin Categoría';
            const stock = p.stock || 0;
            const stockBadge = stock > 10 
                ? '<span class="badge success">En Stock</span>' 
                : (stock > 0 ? '<span class="badge warning">Stock Bajo</span>' : '<span class="badge red">Agotado</span>');
            
            return `
                <tr>
                    <td><strong>#${p.id}</strong></td>
                    <td><strong>${p.nombre}</strong></td>
                    <td>${cat}</td>
                    <td>${formatCOP(p.precio)}</td>
                    <td>${stock} unids. &nbsp; ${stockBadge}</td>
                    <td>
                        <button class="btn-action edit" onclick="window.editItem('productos', ${p.id})" title="Editar">✏️</button>
                        <button class="btn-action delete" onclick="window.deleteItem('productos', ${p.id})" title="Eliminar">🗑️</button>
                    </td>
                </tr>
            `;
        }).join('');

        mainContent.innerHTML = `
            <div class="view-header">
                <h1 class="view-title">Inventario de Productos</h1>
                <button class="btn-primary" id="btnAddProd">+ Nuevo Producto</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Producto</th><th>Categoría</th><th>Precio Unitario</th><th>Disponibilidad</th><th>Acciones</th></tr></thead>
                    <tbody>${trs}</tbody>
                </table>
            </div>
        `;

        document.getElementById('btnAddProd').addEventListener('click', async () => {
            const nombre = prompt('Nombre del nuevo producto:');
            if(nombre) {
                const precio = parseFloat(prompt('Precio:')) || 0;
                const stock = parseInt(prompt('Cantidad en stock:')) || 0;
                let catsList = db.categorias.map(c => `[ID: ${c.id}] ${c.nombre}`).join('\\n');
                const categoria_id = parseInt(prompt(`ID de Categoría:\\n${catsList}`)) || null;

                await apiPost('productos', { nombre, precio, stock, categoria_id });
                await loadAllData();
            }
        });
    }

    function renderClientes() {
        const trs = db.clientes.map(c => `
            <tr>
                <td><strong>#${c.id}</strong></td>
                <td><strong>${c.nombre}</strong></td>
                <td><a href="mailto:${c.email}">${c.email || ''}</a></td>
                <td>${c.tel || ''}</td>
                <td>
                    <button class="btn-action edit" onclick="window.editItem('clientes', ${c.id})" title="Editar">✏️</button>
                    <button class="btn-action delete" onclick="window.deleteItem('clientes', ${c.id})" title="Eliminar">🗑️</button>
                </td>
            </tr>
        `).join('');

        mainContent.innerHTML = `
            <div class="view-header">
                <h1 class="view-title">Directorio de Clientes</h1>
                <button class="btn-primary" id="btnAddCli">+ Registrar Cliente</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>ID</th><th>Razón Social / Nombre</th><th>Correo Electrónico</th><th>Teléfono</th><th>Acciones</th></tr></thead>
                    <tbody>${trs}</tbody>
                </table>
            </div>
        `;

        document.getElementById('btnAddCli').addEventListener('click', async () => {
            const nombre = prompt('Nombre completo o Razón Social del cliente:');
            if(nombre) {
                const email = prompt('Correo electrónico:') || '';
                const tel = prompt('Teléfono:') || '';
                await apiPost('clientes', { nombre, email, tel });
                await loadAllData();
            }
        });
    }

    function renderPedidos() {
        const trs = db.pedidos.map(p => {
            const cli = db.clientes.find(c => c.id === p.cliente_id)?.nombre || 'Desconocido';
            let badgeClass = 'info';
            if(p.estado === 'Completado') badgeClass = 'success';
            if(p.estado === 'Pendiente') badgeClass = 'warning';

            return `
                <tr>
                    <td><strong>#ORD-${p.id}</strong></td>
                    <td>${cli}</td>
                    <td>${p.fecha}</td>
                    <td><span class="badge ${badgeClass}">${p.estado}</span></td>
                    <td><strong>${formatCOP(p.total)}</strong></td>
                    <td>
                        <button class="btn-action edit" onclick="window.editItem('pedidos', ${p.id})" title="Editar">✏️</button>
                        <button class="btn-action delete" onclick="window.deleteItem('pedidos', ${p.id})" title="Eliminar">🗑️</button>
                    </td>
                </tr>
            `;
        }).join('');

        mainContent.innerHTML = `
            <div class="view-header">
                <h1 class="view-title">Órdenes y Pedidos</h1>
                <button class="btn-primary" id="btnAddPed">+ Crear Orden</button>
            </div>
            <div class="module-container">
                <table class="data-table">
                    <thead><tr><th>Orden ID</th><th>Cliente Facturación</th><th>Fecha Emisión</th><th>Estado</th><th>Total a Pagar</th><th>Acciones</th></tr></thead>
                    <tbody>${trs}</tbody>
                </table>
            </div>
        `;

        document.getElementById('btnAddPed').addEventListener('click', async () => {
            let cliList = db.clientes.map(c => `[ID: ${c.id}] ${c.nombre}`).join('\\n');
            const cliente_id = parseInt(prompt(`Por favor, indica el ID del cliente a facturar:\\n${cliList}`));
            
            if (cliente_id && db.clientes.find(c => c.id === cliente_id)) {
                const total = parseFloat(prompt('Total a Pagar del pedido:')) || 0;
                const estado = prompt('Estado del Pedido (Pendiente / Procesando / Completado):') || 'Pendiente';
                const hoy = new Date().toISOString().split('T')[0];
                
                await apiPost('pedidos', { cliente_id, fecha: hoy, total, estado });
                await loadAllData();
            } else if(cliente_id) {
                alert('ID de Cliente no válido.');
            }
        });
    }

    // Inicializar llamando a MySQL
    loadAllData();
});
