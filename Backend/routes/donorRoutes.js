
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const { rejectMissing, rejectInvalid, isValidDate } = require('../utils/validate');

// 1. Display All Donors
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM Donor';

    db.query(sql, (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        res.json(result);
    });
});

// 1b. Display One Donor
router.get('/:id', (req, res) => {
    db.query('SELECT * FROM Donor WHERE Donor_ID = ?', [req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.length === 0) {
            return res.status(404).json({ message: 'Donor not found!' });
        }

        res.json(result[0]);
    });
});

// 2. Insert Donor
router.post('/', (req, res) => {
    const { Donor_ID, Name, DOB, Gender, Blood_Group } = req.body || {};

    if (rejectMissing(res, req.body, ['Donor_ID', 'Name', 'DOB', 'Gender', 'Blood_Group'])) return;
    if (rejectInvalid(res, 'Donor', req.body)) return;

    const sql = 'INSERT INTO Donor (Donor_ID, Name, DOB, Gender, Blood_Group) VALUES (?, ?, ?, ?, ?)';

    db.query(sql, [Donor_ID, Name, DOB, Gender, Blood_Group], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        res.status(201).send('Donor added successfully!');
    });
});

// 3. Update Donor
router.put('/:id', (req, res) => {
    const { Name, DOB, Gender, Blood_Group } = req.body || {};

    if (rejectMissing(res, req.body, ['Name', 'DOB', 'Gender', 'Blood_Group'])) return;
    if (rejectInvalid(res, 'Donor', req.body)) return;

    const sql = 'UPDATE Donor SET Name = ?, DOB = ?, Gender = ?, Blood_Group = ? WHERE Donor_ID = ?';

    db.query(sql, [Name, DOB, Gender, Blood_Group, req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Donor not found!' });
        }

        res.send('Donor updated successfully!');
    });
});

// 4. Delete Donor
router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM Donor WHERE Donor_ID = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Donor not found!' });
        }

        res.send('Donor deleted successfully!');
    });
});

module.exports = router;
