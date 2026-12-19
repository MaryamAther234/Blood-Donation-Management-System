
const express = require('express');
const router = express.Router();

console.log('Blood Bank Routes File Loaded');
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const { rejectMissing, rejectInvalid, isValidDate } = require('../utils/validate');

// 1. Display Blood Banks
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM Blood_Bank';

    db.query(sql, (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        res.json(result);
    });
});

// 1b. Display One Blood Bank
router.get('/:id', (req, res) => {
    db.query('SELECT * FROM Blood_Bank WHERE Bank_ID = ?', [req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.length === 0) {
            return res.status(404).json({ message: 'Blood bank not found!' });
        }

        res.json(result[0]);
    });
});

// 2. Insert Blood Bank
router.post('/', (req, res) => {
    const { Bank_ID, Name, Address, Phone } = req.body || {};

    if (rejectMissing(res, req.body, ['Bank_ID', 'Name', 'Address', 'Phone'])) return;
    if (rejectInvalid(res, 'Blood_Bank', req.body)) return;

    const sql = `
        INSERT INTO Blood_Bank
        (Bank_ID, Name, Address, Phone)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [Bank_ID, Name, Address, Phone], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        res.status(201).send('Blood bank added successfully!');
    });
});

// 3. Update Blood Bank
router.put('/:id', (req, res) => {
    const { Name, Address, Phone } = req.body || {};

    if (rejectMissing(res, req.body, ['Name', 'Address', 'Phone'])) return;
    if (rejectInvalid(res, 'Blood_Bank', req.body)) return;

    const sql = `
        UPDATE Blood_Bank
        SET Name = ?, Address = ?, Phone = ?
        WHERE Bank_ID = ?
    `;

    db.query(sql, [Name, Address, Phone, req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Blood bank not found!' });
        }

        res.send('Blood bank updated successfully!');
    });
});

// 4. Delete Blood Bank
router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM Blood_Bank WHERE Bank_ID = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Blood bank not found!' });
        }

        res.send('Blood bank deleted successfully!');
    });
});

module.exports = router;
