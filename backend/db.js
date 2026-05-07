import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Conexión genérica sin BD para poder crearla si no existe
export const createConnection = async () => {
    return await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || ''
    });
};

// Pool de conexión a la BD ya elegida
export const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
