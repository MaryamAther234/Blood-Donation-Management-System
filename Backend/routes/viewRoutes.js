
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const sendDbError = require('../utils/dbError');

// 1. Donor Donation History
router.get('/donor-donation-history', (req, res) => {
    db.query('SELECT * FROM vw_Donor_Donation_History', (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 2. Staff Details
router.get('/staff-details', (req, res) => {
    db.query('SELECT * FROM vw_Staff_Details', (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 3. Blood Inventory
router.get('/blood-inventory', (req, res) => {
    db.query('SELECT * FROM vw_Blood_Inventory', (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 4. Blood Request Details
router.get('/blood-request-details', (req, res) => {
    db.query('SELECT * FROM vw_Blood_Request_Details', (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 5. Blood Test Details
router.get('/blood-test-details', (req, res) => {
    db.query('SELECT * FROM vw_Blood_Test_Details', (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 6. Transfusion Details
router.get('/transfusion-details', (req, res) => {
    db.query('SELECT * FROM vw_Transfusion_Details', (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

module.exports = router;
