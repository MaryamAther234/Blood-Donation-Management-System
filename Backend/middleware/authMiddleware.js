
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// AUTHENTICATION
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication token required!'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const sql = `
            SELECT User_ID, Username, Role, Staff_ID, Is_Active
            FROM Users
            WHERE User_ID = ?
        `;

        db.query(sql, [decoded.User_ID], (err, result) => {
            if (err) {
                return res.status(500).send(err.message);
            }

            if (
                result.length === 0 ||
                !result[0].Is_Active
            ) {
                return res.status(401).json({
                    message: 'Invalid or inactive account!'
                });
            }

            req.user = result[0];
            next();
        });

    } catch (err) {
        return res.status(401).json({
            message: 'Invalid or expired token!'
        });
    }
};

// ROLE AUTHORIZATION
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        if (
            !req.user ||
            !allowedRoles.includes(req.user.Role)
        ) {
            return res.status(403).json({
                message: 'You are not authorized to perform this action!'
            });
        }

        next();
    };
};

module.exports = {
    authenticate,
    authorizeRoles
};
