require('dotenv').config();

const mysql = require('mysql2');

// A connection POOL instead of a single connection:
// a single connection closes after MySQL's idle timeout and the whole API
// then fails with "Can't add new command when connection is in closed state".
// The pool keeps several connections open and reconnects automatically.
// db.query(sql, values, callback) works exactly the same as before.
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10,
    // Return DATE columns as plain 'YYYY-MM-DD' text. Without this, mysql2 turns
    // them into JS Date objects at local midnight; on a Pakistan (UTC+5) machine
    // 2026-11-20 is then sent as "2026-11-19T19:00:00Z" and the UI shows the day
    // before (and saving an edit stores that wrong day back).
    dateStrings: ['DATE']
});

db.getConnection((err, connection) => {
    if (err) {
        console.log('Database connection failed:', err.message);
    } else {
        console.log('MySQL Database Connected Successfully!');
        connection.release();
    }
});

module.exports = db;
