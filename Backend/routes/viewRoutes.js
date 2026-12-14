
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. Donor Donation History
router.get('/donor-donation-history', (req, res) => {
    db.query('SELECT * FROM vw_donor_donation_history', (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json(result);
    });
});

// 2. Staff Details
router.get('/staff-details', (req, res) => {
    db.query('SELECT * FROM vw_staff_details', (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json(result);
    });
});

// 3. Blood Inventory
router.get('/blood-inventory', (req, res) => {
    db.query('SELECT * FROM vw_blood_inventory', (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json(result);
    });
});

// 4. Blood Request Details
router.get('/blood-request-details', (req, res) => {
    db.query('SELECT * FROM vw_blood_request_details', (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json(result);
    });
});

// 5. Blood Test Details
router.get('/blood-test-details', (req, res) => {
    db.query('SELECT * FROM vw_blood_test_details', (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json(result);
    });
});

// 6. Transfusion Details
router.get('/transfusion-details', (req, res) => {
    db.query('SELECT * FROM vw_transfusion_details', (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json(result);
    });
});

module.exports = router;
