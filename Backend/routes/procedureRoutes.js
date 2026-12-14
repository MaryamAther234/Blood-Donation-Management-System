console.log('PROCEDURE ROUTES FILE LOADED');
const express = require('express');
const router = express.Router();
const db = require('../config/db');
router.get('/test', (req, res) => {
    res.send('Procedure routes are working!');
});
router.get('/search-donors', (req, res) => {
    const { bloodGroup, name } = req.query;

    db.query(
        'CALL sp_SearchDonors(?, ?)',
        [bloodGroup || null, name || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(result[0]);
        }
    );
});

router.get('/blood-inventory', (req, res) => {
    const { bloodGroup, status, bankId } = req.query;

    db.query(
        'CALL sp_GetBloodInventory(?, ?, ?)',
        [bloodGroup || null, status || null, bankId || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(result[0]);
        }
    );
});

router.put('/requests/:requestId/status', (req, res) => {
    const { requestId } = req.params;
    const { status } = req.body;

    db.query(
        'CALL sp_UpdateRequestStatus(?, ?)',
        [requestId, status || null],
        (err, result) => {
            if (err) {
                return res.status(400).json({ error: err.message });
            }

            res.json({
                message: 'Request status updated successfully'
            });
        }
    );
});

router.get('/reports/weekly-donations', (req, res) => {
    const { startDate, endDate } = req.query;

    db.query(
        'CALL sp_WeeklyDonationReport(?, ?)',
        [startDate, endDate],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(result[0]);
        }
    );
});

router.get('/reports/monthly-donations', (req, res) => {
    const { startDate, endDate } = req.query;

    db.query(
        'CALL sp_MonthlyDonationReport(?, ?)',
        [startDate, endDate],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(result[0]);
        }
    );
});

router.get('/reports/transfusions', (req, res) => {
    const { startDate, endDate } = req.query;

    db.query(
        'CALL sp_TransfusionReport(?, ?)',
        [startDate, endDate],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(result[0]);
        }
    );
});

module.exports = router;
