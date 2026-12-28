const mysql = require("mysql2/promise");

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "smart_hostel",
    ssl: process.env.DB_SSL === "true" ? {rejectUnauthorized: true} :undefined,
    waitForConnections: true,
    connectionLimit: 10
});

async function testConnection() {
    try {
        const connection = await db.getConnection();
        console.log("MySQL Connected Successfully!");
        connection.release();
    } catch (error) {
        console.error("MySQL connection failed:", error.message);
    }
}

testConnection();

module.exports = db;