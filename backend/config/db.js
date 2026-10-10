const mysql = require("mysql2/promise");

const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "011255",
    database: "smart_hostel",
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