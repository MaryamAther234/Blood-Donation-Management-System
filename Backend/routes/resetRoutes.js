const express = require('express');
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { restoreDatabaseSnapshot } = require('../utils/restoreDbSnapshot');

const router = express.Router();

// Manager-only: restore every table to the captured original snapshot.
router.post(
    '/reset-database',
    authenticate,
    authorizeRoles('manager'),
    async (req, res) => {
        try {
            const result = await restoreDatabaseSnapshot(db);
            res.json(result);
        } catch (err) {
            if (err.status) {
                return res.status(err.status).json({ message: err.message });
            }
            return sendDbError(res, err);
        }
    }
);

module.exports = router;
