// Captures the CURRENT live database rows as the "original" reset baseline.
// Run from Backend/:  node scripts/captureDbSnapshot.js
// Does not change table data.

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const OUT_PATH = path.join(__dirname, '..', 'data', 'db-baseline.json');

function serializeValue(value) {
    if (value instanceof Date) {
        return value.toISOString().slice(0, 19).replace('T', ' ');
    }
    if (Buffer.isBuffer(value)) {
        return value.toString('utf8');
    }
    return value;
}

(async () => {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        allowPublicKeyRetrieval: true,
        dateStrings: true,
    });

    try {
        const [tableRows] = await connection.query(
            "SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'"
        );
        const tables = tableRows.map((row) => Object.values(row)[0]);
        const snapshot = {
            capturedAt: new Date().toISOString(),
            database: process.env.DB_NAME,
            tables: {},
            autoIncrement: {},
        };

        for (const table of tables) {
            const [rows] = await connection.query('SELECT * FROM ??', [table]);
            snapshot.tables[table] = rows.map((row) => {
                const clean = {};
                Object.entries(row).forEach(([key, value]) => {
                    clean[key] = serializeValue(value);
                });
                return clean;
            });

            const [status] = await connection.query('SHOW TABLE STATUS LIKE ?', [table]);
            if (status[0] && status[0].Auto_increment != null) {
                snapshot.autoIncrement[table] = status[0].Auto_increment;
            }
        }

        fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
        fs.writeFileSync(OUT_PATH, JSON.stringify(snapshot, null, 2));

        console.log('Snapshot saved:', OUT_PATH);
        Object.entries(snapshot.tables).forEach(([table, rows]) => {
            console.log(`  ${table}: ${rows.length} row(s)`);
        });
    } finally {
        await connection.end();
    }
})().catch((err) => {
    console.error('Snapshot failed:', err.message);
    process.exit(1);
});
