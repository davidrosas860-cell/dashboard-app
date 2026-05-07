import { createConnection } from './db.js';
import dotenv from 'dotenv';
dotenv.config();

async function setup() {
    let connection;
    try {
        console.log("Iniciando script de instalación...");
        connection = await createConnection();

        // 2. Crear Tablas
        console.log("Creando tabla 'usuarios'...");
        await connection.query(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                nombre VARCHAR(100)
            )
        `);

        console.log("Creando tabla 'categorias'...");
        await connection.query(`
            CREATE TABLE IF NOT EXISTS categorias (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                descripcion TEXT
            )
        `);

        console.log("Creando tabla 'productos'...");
        await connection.query(`
            CREATE TABLE IF NOT EXISTS productos (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                precio DECIMAL(10, 2) NOT NULL,
                categoria_id INT,
                FOREIGN KEY (categoria_id) REFERENCES categorias(id)
            )
        `);

        console.log("Creando tabla 'clientes'...");
        await connection.query(`
            CREATE TABLE IF NOT EXISTS clientes (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                email VARCHAR(255),
                telefono VARCHAR(20)
            )
        `);

        console.log("Creando tabla 'pedidos'...");
        await connection.query(`
            CREATE TABLE IF NOT EXISTS pedidos (
                id SERIAL PRIMARY KEY,
                cliente_id INT,
                fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                total DECIMAL(10, 2),
                FOREIGN KEY (cliente_id) REFERENCES clientes(id)
            )
        `);

        // 3. Crear usuario administrador por defecto
        console.log("Verificando usuario administrador por defecto...");
        const { rows } = await connection.query(`SELECT id FROM usuarios WHERE email = 'admin@admin.com'`);
        if (rows.length === 0) {
            console.log("Insertando usuario admin...");
            await connection.query(`
                INSERT INTO usuarios (email, password, nombre) 
                VALUES ('admin@admin.com', 'admin123', 'Administrador')
            `);
            console.log("Usuario 'admin@admin.com' (pass: admin123) creado exitosamente.");
        } else {
            console.log("El usuario admin ya existe.");
        }

        console.log("¡Instalación completada con éxito!");

    } catch (error) {
        console.error("Error durante la instalación:", error);
    } finally {
        if (connection) {
            await connection.end();
            process.exit(0);
        }
    }
}

setup();
