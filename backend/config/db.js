const mysql = require("mysql2/promise");

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "smart_hostel",
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    connectionLimit:5,
    maxIdle:1,
    idleTimeout:60000,
    enableKeepAlive:true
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