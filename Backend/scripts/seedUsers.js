// scripts/seedUsers.js
// Creates one demo login account per role (passwords are stored hashed with bcrypt).
// Run once after loading the database:   node scripts/seedUsers.js
// It is safe to run again: accounts that already exist are skipped.

const bcrypt = require('bcryptjs');
const db = require('../config/db');

// Username = the demo e-mails already used on the frontend login page.
// Staff_ID must exist in the Staff table and match the role.
const accounts = [
    { Username: 'manager@bloodbank.local',   Password: 'Manager@123',   Role: 'manager',        Staff_ID: 'S001' },
    { Username: 'nurse@bloodbank.local',     Password: 'Nurse@1234',    Role: 'nurse',          Staff_ID: 'S002' },
    { Username: 'lab@bloodbank.local',       Password: 'LabTech@123',   Role: 'lab_technician', Staff_ID: 'S003' },
    { Username: 'reception@bloodbank.local', Password: 'Reception@123', Role: 'reception',      Staff_ID: 'S006' }
];

const query = (sql, values) =>
    new Promise((resolve, reject) => {
        db.query(sql, values, (err, result) => (err ? reject(err) : resolve(result)));
    });

(async () => {
    try {
        for (const account of accounts) {
            const hash = await bcrypt.hash(account.Password, 10);

            const result = await query(
                `INSERT IGNORE INTO Users (Username, Password_Hash, Role, Staff_ID, Is_Active)
                 VALUES (?, ?, ?, ?, 1)`,
                [account.Username, hash, account.Role, account.Staff_ID]
            );

            console.log(
                result.affectedRows
                    ? `Created  ${account.Role.padEnd(15)} ${account.Username}`
                    : `Skipped  ${account.Role.padEnd(15)} ${account.Username} (already exists)`
            );
        }
    } catch (err) {
        console.error('Seeding failed:', err.message);
        process.exitCode = 1;
    } finally {
        db.end();
    }
})();
