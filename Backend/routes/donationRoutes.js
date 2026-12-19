
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const { rejectMissing, rejectInvalid, isValidDate } = require('../utils/validate');

// 1. Display Donations
// Optional SQL search: ?q=text  and/or ?Donor_ID=...
router.get('/', (req, res) => {
    const where = [];
    const values = [];
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const donorId = req.query.Donor_ID;

    if (donorId) {
        where.push('dn.Donor_ID = ?');
        values.push(donorId);
    }

    if (q) {
        where.push(`(
            CAST(dn.Donation_ID AS CHAR) LIKE ?
            OR CAST(dn.Donor_ID AS CHAR) LIKE ?
            OR d.Name LIKE ?
            OR CAST(dn.Quantity AS CHAR) LIKE ?
        )`);
        const like = `%${q}%`;
        values.push(like, like, like, like);
    }

    let sql = `
        SELECT 
            dn.Donation_ID,
            dn.Donation_Date,
            dn.Quantity,
            dn.Donor_ID,
            d.Name AS Donor_Name
        FROM Donation dn
        JOIN Donor d ON dn.Donor_ID = d.Donor_ID
    `;

    if (where.length > 0) {
        sql += ` WHERE ${where.join(' AND ')}`;
    }

    db.query(sql, values, (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        res.json(result);
    });
});

// 1b. Display One Donation
router.get('/:id', (req, res) => {
    const sql = `
        SELECT
            dn.Donation_ID,
            dn.Donation_Date,
            dn.Quantity,
            dn.Donor_ID,
            d.Name AS Donor_Name
        FROM Donation dn
        JOIN Donor d ON dn.Donor_ID = d.Donor_ID
        WHERE dn.Donation_ID = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.length === 0) {
            return res.status(404).json({ message: 'Donation not found!' });
        }

        res.json(result[0]);
    });
});

// 2. Insert Donation
router.post('/', (req, res) => {
    const { Donation_ID, Donation_Date, Quantity, Donor_ID } = req.body || {};

    if (rejectMissing(res, req.body, ['Donation_ID', 'Donation_Date', 'Quantity', 'Donor_ID'])) return;
    if (rejectInvalid(res, 'Donation', req.body)) return;

    const sql = `
        INSERT INTO Donation
        (Donation_ID, Donation_Date, Quantity, Donor_ID)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [Donation_ID, Donation_Date, Quantity, Donor_ID], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        res.status(201).send('Donation added successfully!');
    });
});

// 3. Update Donation
router.put('/:id', (req, res) => {
    const { Donation_Date, Quantity, Donor_ID } = req.body || {};

    if (rejectMissing(res, req.body, ['Donation_Date', 'Quantity', 'Donor_ID'])) return;
    if (rejectInvalid(res, 'Donation', req.body)) return;

    const sql = `
        UPDATE Donation
        SET Donation_Date = ?, Quantity = ?, Donor_ID = ?
        WHERE Donation_ID = ?
    `;

    db.query(sql, [Donation_Date, Quantity, Donor_ID, req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Donation not found!' });
        }

        res.send('Donation updated successfully!');
    });
});

// 4. Delete Donation
router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM Donation WHERE Donation_ID = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return sendDbError(res, err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Donation not found!' });
        }

        res.send('Donation deleted successfully!');
    });
});

module.exports = router;
