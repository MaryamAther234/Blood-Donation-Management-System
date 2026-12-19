const express = require('express');
const bcrypt = require('bcryptjs');
const createCrudRouter = require('../utils/crudRouter');
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const validatePasswordWithSql = require('../utils/validatePasswordSql');
const { rejectInvalid } = require('../utils/validate');

const router = express.Router();

// Staff.Role (UI / Staff table) -> Users.Role (ENUM)
const STAFF_TO_USER_ROLE = {
    Nurse: 'nurse',
    'Lab Technician': 'lab_technician',
    Manager: 'manager',
    Receptionist: 'reception',
};

/**
 * Manager onboarding: create Staff + role subtype row + Users login
 * in one transaction so login credentials always match a real staff member.
 *
 * Body:
 *   Staff_ID, Name, Role, Supervisor_ID? (optional),
 *   Username, Password,
 *   Role_Detail?  (Nurse Qualification / Lab Specialty / Manager Department)
 */
router.post('/onboard', async (req, res) => {
    const body = req.body || {};
    const {
        Staff_ID,
        Name,
        Role,
        Supervisor_ID,
        Username,
        Password,
        Role_Detail,
    } = body;

    if (!Staff_ID || !Name || !Role || !Username || !Password) {
        return res.status(400).json({
            message:
                'Staff_ID, Name, Role, Username and Password are required!',
        });
    }

    if (typeof Username !== 'string' || typeof Password !== 'string') {
        return res.status(400).json({
            message: 'Username and Password must be text!',
        });
    }

    // format rules: names without digits, valid IDs, role, username, role detail
    if (
        rejectInvalid(res, 'Staff', body) ||
        rejectInvalid(res, 'Users', body) ||
        rejectInvalid(res, 'Onboard', body)
    ) {
        return;
    }

    const userRole = STAFF_TO_USER_ROLE[Role];
    if (!userRole) {
        return res.status(400).json({
            message:
                'Invalid staff role! Use Nurse, Lab Technician, Manager, or Receptionist.',
        });
    }

    const detail =
        Role_Detail && String(Role_Detail).trim()
            ? String(Role_Detail).trim()
            : 'General';

    let connection;
    try {
        // SQL password rules (length, upper, lower, digit, special)
        await validatePasswordWithSql(db, Password);

        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        await connection.query(
            `INSERT INTO Staff (Staff_ID, Name, Role, Supervisor_ID)
             VALUES (?, ?, ?, ?)`,
            [Staff_ID, Name, Role, Supervisor_ID || null]
        );

        if (Role === 'Nurse') {
            await connection.query(
                `INSERT INTO Nurse (Staff_ID, Qualification) VALUES (?, ?)`,
                [Staff_ID, detail]
            );
        } else if (Role === 'Lab Technician') {
            await connection.query(
                `INSERT INTO Lab_Technician (Staff_ID, Lab_Specialty) VALUES (?, ?)`,
                [Staff_ID, detail]
            );
        } else if (Role === 'Manager') {
            await connection.query(
                `INSERT INTO Manager (Staff_ID, Department) VALUES (?, ?)`,
                [Staff_ID, detail]
            );
        } else if (Role === 'Receptionist') {
            await connection.query(
                `INSERT INTO Reception (Staff_ID) VALUES (?)`,
                [Staff_ID]
            );
        }

        const passwordHash = await bcrypt.hash(Password, 10);
        const [userResult] = await connection.query(
            `INSERT INTO Users
             (Username, Password_Hash, Role, Staff_ID, Is_Active)
             VALUES (?, ?, ?, ?, 1)`,
            [Username, passwordHash, userRole, Staff_ID]
        );

        await connection.commit();

        return res.status(201).json({
            message: 'Staff member and login account created successfully!',
            staff: {
                Staff_ID,
                Name,
                Role,
                Supervisor_ID: Supervisor_ID || null,
            },
            user: {
                User_ID: userResult.insertId,
                Username,
                Role: userRole,
                Staff_ID,
            },
            // Plain password returned once so the manager can share it.
            // It is stored hashed in the database.
            credentials: {
                Username,
                Password,
                Role: userRole,
            },
        });
    } catch (err) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (_) {
                // ignore rollback errors
            }
        }
        return sendDbError(res, err);
    } finally {
        if (connection) connection.release();
    }
});

router.use(
    createCrudRouter(
        'Staff',
        ['Staff_ID'],
        ['Staff_ID', 'Name', 'Role', 'Supervisor_ID']
    )
);

module.exports = router;
