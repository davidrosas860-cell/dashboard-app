import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { db } from './db.js';

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Fix dotenv path
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Servir la aplicación de Vite compilada
app.use(express.static(join(__dirname, '../frontend/dist')));

// --- LOGIN ---
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const { rows: users } = await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        if (users.length === 0) return res.status(401).json({ message: 'Usuario no encontrado' });

        const user = users[0];
        if (user.password !== password) return res.status(401).json({ message: 'Contraseña incorrecta' });

        const token = jwt.sign(
            { id: user.id, email: user.email, nombre: user.nombre },
            process.env.JWT_SECRET || 'supersecretkey_1234',
            { expiresIn: '8h' }
        );
        res.json({ token, user: { email: user.email, nombre: user.nombre } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// Middleware JWT
const verifyToken = (req, res, next) => {
    const header = req.headers['authorization'];
    if (!header) return res.status(403).json({ message: 'No hay token provisto' });
    const token = header.split(' ')[1];
    jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey_1234', (err, decoded) => {
        if (err) return res.status(401).json({ message: 'Token no válido' });
        req.userId = decoded.id;
        next();
    });
};

// --- CATEGORIAS ---
app.get('/api/categorias', verifyToken, async (req, res) => {
    try { const { rows } = await db.query('SELECT * FROM categorias'); res.json(rows); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/categorias', verifyToken, async (req, res) => {
    const { nombre, desc } = req.body;
    try { const { rows } = await db.query('INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING id', [nombre, desc]); res.json({ id: rows[0].id }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.put('/api/categorias/:id', verifyToken, async (req, res) => {
    const { nombre, desc } = req.body;
    try { await db.query('UPDATE categorias SET nombre=$1, descripcion=$2 WHERE id=$3', [nombre, desc, req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/categorias/:id', verifyToken, async (req, res) => {
    try { await db.query('DELETE FROM categorias WHERE id=$1', [req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});

// --- PRODUCTOS ---
app.get('/api/productos', verifyToken, async (req, res) => {
    try { const { rows } = await db.query('SELECT * FROM productos'); res.json(rows); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/productos', verifyToken, async (req, res) => {
    const { nombre, precio, categoria_id, stock } = req.body;
    try { const { rows } = await db.query('INSERT INTO productos (nombre, precio, categoria_id, stock) VALUES ($1, $2, $3, $4) RETURNING id', [nombre, precio, categoria_id, stock]); res.json({ id: rows[0].id }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.put('/api/productos/:id', verifyToken, async (req, res) => {
    const { nombre, precio, stock } = req.body;
    try { await db.query('UPDATE productos SET nombre=$1, precio=$2, stock=$3 WHERE id=$4', [nombre, precio, stock, req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/productos/:id', verifyToken, async (req, res) => {
    try { await db.query('DELETE FROM productos WHERE id=$1', [req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});

// --- CLIENTES ---
app.get('/api/clientes', verifyToken, async (req, res) => {
    try { const { rows } = await db.query('SELECT * FROM clientes'); res.json(rows); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/clientes', verifyToken, async (req, res) => {
    const { nombre, email, tel } = req.body;
    try { const { rows } = await db.query('INSERT INTO clientes (nombre, email, telefono) VALUES ($1, $2, $3) RETURNING id', [nombre, email, tel]); res.json({ id: rows[0].id }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.put('/api/clientes/:id', verifyToken, async (req, res) => {
    const { nombre, email, tel } = req.body;
    try { await db.query('UPDATE clientes SET nombre=$1, email=$2, telefono=$3 WHERE id=$4', [nombre, email, tel, req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/clientes/:id', verifyToken, async (req, res) => {
    try { await db.query('DELETE FROM clientes WHERE id=$1', [req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});

// --- PEDIDOS ---
app.get('/api/pedidos', verifyToken, async (req, res) => {
    try { const { rows } = await db.query('SELECT * FROM pedidos'); res.json(rows); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/pedidos', verifyToken, async (req, res) => {
    const { cliente_id, fecha, total, estado } = req.body;
    try { const { rows } = await db.query('INSERT INTO pedidos (cliente_id, fecha, total, estado) VALUES ($1, $2, $3, $4) RETURNING id', [cliente_id, fecha, total, estado]); res.json({ id: rows[0].id }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.put('/api/pedidos/:id', verifyToken, async (req, res) => {
    const { estado, total } = req.body;
    try { await db.query('UPDATE pedidos SET estado=$1, total=$2 WHERE id=$3', [estado, total, req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/pedidos/:id', verifyToken, async (req, res) => {
    try { await db.query('DELETE FROM pedidos WHERE id=$1', [req.params.id]); res.json({ success: true }); }
    catch (e) { res.status(500).json({ error: e.message }); }
});

// Sincronizar base de datos - Crear columnas si faltan
const addColumn = async (table, colDef) => {
    try { await db.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${colDef}`); }
    catch (e) { console.error(e.message); }
};

const syncDB = async () => {
    await addColumn('productos', 'stock INT DEFAULT 0');
    await addColumn('pedidos', "estado VARCHAR(50) DEFAULT 'Pendiente'");
};

app.listen(PORT, async () => {
    await syncDB();
    console.log(`Servidor Backend corriendo en http://localhost:${PORT}`);
});
