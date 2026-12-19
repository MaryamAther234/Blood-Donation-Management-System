const jwt = require('jsonwebtoken');
const express = require('express');
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const validatePasswordWithSql = require('../utils/validatePasswordSql');
const { rejectInvalid } = require('../utils/validate');
const bcrypt = require('bcryptjs');

const {
    authenticate,
    authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

const roleMapping = {
    manager: 'manager',
    nurse: 'nurse',
    lab_technician: 'labtechnician',
    reception: 'receptionist'
};

// CHECK STAFF ROLE
const validateStaff = (Staff_ID, Role, callback) => {
    const sql = `
        SELECT Staff_ID, Role
        FROM Staff
        WHERE Staff_ID = ?
    `;

    db.query(sql, [Staff_ID], (err, result) => {
        if (err) return callback(err);

        if (result.length === 0) {
            return callback(null, false);
        }

        const actualRole = result[0].Role
            .toLowerCase()
            .replace(/[\s_-]/g, '');

        const expectedRole = roleMapping[Role];

        callback(null, actualRole === expectedRole);
    });
};

// CREATE USER ACCOUNT
const createUser = (req, res) => {
    const { Username, Password, Role, Staff_ID } = req.body || {};

    if (!Username || !Password || !Role || !Staff_ID) {
        return res.status(400).json({
            message: 'All required fields must be provided!'
        });
    }

    if (typeof Username !== 'string' || typeof Password !== 'string') {
        return res.status(400).json({
            message: 'Username and Password must be text!'
        });
    }

    if (rejectInvalid(res, 'Users', req.body)) return;

    if (!roleMapping[Role]) {
        return res.status(400).json({
            message: 'Invalid user role!'
        });
    }

    validateStaff(Staff_ID, Role, async (err, isValid) => {
        if (err) return sendDbError(res, err);

        if (!isValid) {
            return res.status(400).json({
                message: 'Staff ID does not match the selected role!'
            });
        }

        try {
            // Enforce password rules in MySQL before hashing
            await validatePasswordWithSql(db, Password);

            const Password_Hash = await bcrypt.hash(Password, 10);

            const sql = `
                INSERT INTO Users
                (Username, Password_Hash, Role, Staff_ID, Is_Active)
                VALUES (?, ?, ?, ?, 1)
            `;

            db.query(
                sql,
                [Username, Password_Hash, Role, Staff_ID],
                (err, result) => {
                    if (err) return sendDbError(res, err);

                    res.status(201).json({
                        message: 'User created successfully!',
                        User_ID: result.insertId
                    });
                }
            );

        } catch (err) {
            sendDbError(res, err);
        }
    });
};

// REGISTER USER
// First account must be Manager.
// All further accounts require Manager authentication.
router.post('/register', (req, res) => {
    db.query('SELECT COUNT(*) AS total FROM Users', (err, result) => {
        if (err) return sendDbError(res, err);

        if (result[0].total === 0) {
            if ((req.body || {}).Role !== 'manager') {
                return res.status(400).json({
                    message: 'The first account must be a Manager!'
                });
            }

            return createUser(req, res);
        }

        authenticate(req, res, () => {
            authorizeRoles('manager')(req, res, () => {
                createUser(req, res);
            });
        });
    });
});

// USER LOGIN
router.post('/login', (req, res) => {
    const { Username, Password } = req.body || {};

    if (
        !Username || !Password ||
        typeof Username !== 'string' || typeof Password !== 'string'
    ) {
        return res.status(400).json({
            message: 'Username and Password are required!'
        });
    }

    const sql = `
        SELECT U.User_ID, U.Username, U.Password_Hash,
               U.Role, U.Staff_ID, U.Is_Active, S.Name
        FROM Users U
        JOIN Staff S ON U.Staff_ID = S.Staff_ID
        WHERE U.Username = ?
    `;

    db.query(sql, [Username], async (err, result) => {
        if (err) return sendDbError(res, err);

        if (result.length === 0) {
            return res.status(401).json({
                message: 'Invalid username or password!'
            });
        }

        const user = result[0];

        if (!user.Is_Active) {
            return res.status(403).json({
                message: 'Your account is inactive!'
            });
        }

        try {
            const isMatch = await bcrypt.compare(
                Password,
                user.Password_Hash
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: 'Invalid username or password!'
                });
            }

            // Username + Role are included so a token that no longer matches
            // the Users table (e.g. after the database was reloaded) is rejected
            const token = jwt.sign(
                { User_ID: user.User_ID, Username: user.Username, Role: user.Role },
                process.env.JWT_SECRET,
                { expiresIn: '8h' }
            );

            res.json({
                message: 'Login successful!',
                token,
                user: {
                    User_ID: user.User_ID,
                    Username: user.Username,
                    Role: user.Role,
                    Staff_ID: user.Staff_ID,
                    Name: user.Name
                }
            });

        } catch (err) {
            sendDbError(res, err);
        }
    });
});

// GET ALL USERS - MANAGER ONLY
router.get(
    '/',
    authenticate,
    authorizeRoles('manager'),
    (req, res) => {
        const sql = `
            SELECT User_ID, Username, Role, Staff_ID,
                   Is_Active, Created_At
            FROM Users
        `;

        db.query(sql, (err, result) => {
            if (err) return sendDbError(res, err);

            res.json(result);
        });
    }
);

// GET ONE USER - MANAGER ONLY
router.get(
    '/:User_ID',
    authenticate,
    authorizeRoles('manager'),
    (req, res) => {
        const sql = `
            SELECT User_ID, Username, Role, Staff_ID,
                   Is_Active, Created_At
            FROM Users
            WHERE User_ID = ?
        `;

        db.query(sql, [req.params.User_ID], (err, result) => {
            if (err) return sendDbError(res, err);

            if (result.length === 0) {
                return res.status(404).send('User not found!');
            }

            res.json(result[0]);
        });
    }
);

// UPDATE USER - MANAGER ONLY
router.put(
    '/:User_ID',
    authenticate,
    authorizeRoles('manager'),
    (req, res) => {
        const { Username, Password, Role, Staff_ID, Is_Active } = req.body || {};

        if (!Username || !Role || !Staff_ID) {
            return res.status(400).send('Required fields are missing!');
        }

        if (Password !== undefined && Password !== null && typeof Password !== 'string') {
            return res.status(400).send('Password must be text!');
        }

        if (rejectInvalid(res, 'Users', req.body)) return;

        if (!roleMapping[Role]) {
            return res.status(400).send('Invalid user role!');
        }

        validateStaff(Staff_ID, Role, async (err, isValid) => {
            if (err) return sendDbError(res, err);

            if (!isValid) {
                return res.status(400).send(
                    'Staff ID does not match the selected role!'
                );
            }

            try {
                let sql;
                let values;

                if (Password) {
                    // same SQL password-strength rules as registration
                    await validatePasswordWithSql(db, Password);

                    const Password_Hash = await bcrypt.hash(Password, 10);

                    sql = `
                        UPDATE Users
                        SET Username = ?, Password_Hash = ?, Role = ?,
                            Staff_ID = ?, Is_Active = ?
                        WHERE User_ID = ?
                    `;

                    values = [
                        Username, Password_Hash, Role,
                        Staff_ID, Is_Active ?? 1, req.params.User_ID
                    ];

                } else {
                    sql = `
                        UPDATE Users
                        SET Username = ?, Role = ?, Staff_ID = ?,
                            Is_Active = ?
                        WHERE User_ID = ?
                    `;

                    values = [
                        Username, Role, Staff_ID,
                        Is_Active ?? 1, req.params.User_ID
                    ];
                }

                db.query(sql, values, (err, result) => {
                    if (err) return sendDbError(res, err);

                    if (result.affectedRows === 0) {
                        return res.status(404).send('User not found!');
                    }

                    res.send('User updated successfully!');
                });

            } catch (err) {
                sendDbError(res, err);
            }
        });
    }
);

// DELETE USER - MANAGER ONLY
router.delete(
    '/:User_ID',
    authenticate,
    authorizeRoles('manager'),
    (req, res) => {
        if (Number(req.params.User_ID) === req.user.User_ID) {
            return res.status(400).send(
                'Manager cannot delete their own account!'
            );
        }

        const sql = 'DELETE FROM Users WHERE User_ID = ?';

        db.query(sql, [req.params.User_ID], (err, result) => {
            if (err) return sendDbError(res, err);

            if (result.affectedRows === 0) {
                return res.status(404).send('User not found!');
            }

            res.send('User deleted successfully!');
        });
    }
);

module.exports = router;