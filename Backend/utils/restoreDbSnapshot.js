// Restores every base table to the captured baseline snapshot.
// Does NOT drop the database, tables, views, or procedures, so the
// existing mysql2 pool and open connections keep working.

const fs = require('fs');
const path = require('path');

const SNAPSHOT_PATH = path.join(__dirname, '..', 'data', 'db-baseline.json');

// Parents first. Names are matched case-insensitively against live tables.
const INSERT_ORDER = [
    'blood_bank',
    'donor',
    'staff',
    'recipient',
    'hospital',
    'donation',
    'donor_phone',
    'staff_phone',
    'voluntary_donor',
    'replacement_donor',
    'nurse',
    'lab_technician',
    'manager',
    'reception',
    'users',
    'blood_unit',
    'blood_request',
    'blood_test',
    'transfusion',
    'transfusion_unit',
    'allocates',
];

let restoreInProgress = false;

function loadSnapshot() {
    if (!fs.existsSync(SNAPSHOT_PATH)) {
        const error = new Error(
            'Database baseline snapshot is missing. Run node scripts/captureDbSnapshot.js'
        );
        error.status = 500;
        throw error;
    }
    return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
}

function findKey(object, name) {
    if (!object) return null;
    if (Object.prototype.hasOwnProperty.call(object, name)) return name;
    const lower = String(name).toLowerCase();
    return Object.keys(object).find((key) => key.toLowerCase() === lower) || null;
}

async function restoreDatabaseSnapshot(db) {
    if (restoreInProgress) {
        const error = new Error('A database reset is already running.');
        error.status = 409;
        throw error;
    }

    restoreInProgress = true;
    const snapshot = loadSnapshot();
    const connection = await db.promise().getConnection();

    try {
        const [tableRows] = await connection.query(
            "SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'"
        );
        const liveNames = tableRows.map((row) => Object.values(row)[0]);
        const liveByLower = {};
        liveNames.forEach((name) => {
            liveByLower[String(name).toLowerCase()] = name;
        });

        const ordered = [];
        INSERT_ORDER.forEach((canonical) => {
            const live = liveByLower[canonical];
            const snapKey = findKey(snapshot.tables, canonical) || findKey(snapshot.tables, live);
            if (live && snapKey) {
                ordered.push({ live, snapKey });
            }
        });

        Object.keys(snapshot.tables).forEach((name) => {
            const live = liveByLower[String(name).toLowerCase()];
            if (live && !ordered.some((item) => item.live === live)) {
                ordered.push({ live, snapKey: name });
            }
        });

        await connection.beginTransaction();
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');

        for (let i = ordered.length - 1; i >= 0; i -= 1) {
            await connection.query('DELETE FROM ??', [ordered[i].live]);
        }

        for (const item of ordered) {
            const rows = snapshot.tables[item.snapKey] || [];
            if (rows.length === 0) continue;

            const columns = Object.keys(rows[0]);
            const values = rows.map((row) => columns.map((column) => row[column]));
            await connection.query('INSERT INTO ?? (??) VALUES ?', [
                item.live,
                columns,
                values,
            ]);
        }

        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        await connection.commit();

        // ALTER TABLE causes an implicit commit, so it must run after COMMIT.
        const autoIncrement = snapshot.autoIncrement || {};
        for (const [table, value] of Object.entries(autoIncrement)) {
            const live = liveByLower[String(table).toLowerCase()];
            if (live && Number(value) > 0) {
                await connection.query('ALTER TABLE ?? AUTO_INCREMENT = ?', [
                    live,
                    Number(value),
                ]);
            }
        }

        const counts = {};
        for (const item of ordered) {
            const [result] = await connection.query('SELECT COUNT(*) AS n FROM ??', [
                item.live,
            ]);
            counts[item.live] = result[0].n;
        }

        const [ping] = await connection.query('SELECT 1 AS ok');
        const [views] = await connection.query(
            "SHOW FULL TABLES WHERE Table_type = 'VIEW'"
        );
        const [procs] = await connection.query(
            'SHOW PROCEDURE STATUS WHERE Db = DATABASE()'
        );

        return {
            message: 'Database restored to the original snapshot.',
            capturedAt: snapshot.capturedAt,
            connectionOk: ping[0].ok === 1,
            viewCount: views.length,
            procedureCount: procs.length,
            counts,
        };
    } catch (err) {
        try {
            await connection.rollback();
        } catch (_) {
            // ignore rollback errors
        }
        throw err;
    } finally {
        try {
            await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        } catch (_) {
            // connection may already be gone
        }
        connection.release();
        restoreInProgress = false;
    }
}

module.exports = {
    restoreDatabaseSnapshot,
    SNAPSHOT_PATH,
};
