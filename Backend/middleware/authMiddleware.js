
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const sendDbError = require('../utils/dbError');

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
                return sendDbError(res, err);
            }

            if (
                result.length === 0 ||
                !result[0].Is_Active
            ) {
                return res.status(401).json({
                    message: 'Invalid or inactive account!'
                });
            }

            // The token must still describe the same account. After the database
            // is reloaded/reset, the same User_ID can belong to someone else;
            // without this check the user would look logged in but get 403s.
            // 401 makes the frontend log out and show the login page.
            if (
                decoded.Username !== result[0].Username ||
                decoded.Role !== result[0].Role
            ) {
                return res.status(401).json({
                    message: 'Your session is out of date. Please log in again.'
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

// ROLE NAMES (same values as the Users.Role column in the database)
const ROLES = {
    MANAGER: 'manager',
    NURSE: 'nurse',
    LAB: 'lab_technician',
    RECEPTION: 'reception'
};

// ONE-LINE PROTECTION FOR A WHOLE ROUTE GROUP
// 1) authenticate        -> the request must carry a valid JWT token
// 2) check the user role -> readRoles for GET requests,
//                           writeRoles for POST / PUT / DELETE
const authorizeAccess = (readRoles, writeRoles) => [
    authenticate,
    (req, res, next) => {
        const isRead = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
        authorizeRoles(...(isRead ? readRoles : writeRoles))(req, res, next);
    }
];

module.exports = {
    authenticate,
    authorizeRoles,
    authorizeAccess,
    ROLES
};
