
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. Display Donations
router.get('/', (req, res) => {
    const sql = `
        SELECT 
            dn.Donation_ID,
            dn.Donation_Date,
            dn.Quantity,
            dn.Donor_ID,
            d.Name AS Donor_Name
        FROM Donation dn
        JOIN Donor d ON dn.Donor_ID = d.Donor_ID
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json(result);
    });
});

// 2. Insert Donation
router.post('/', (req, res) => {
    const { Donation_ID, Donation_Date, Quantity, Donor_ID } = req.body;

    const sql = `
        INSERT INTO Donation
        (Donation_ID, Donation_Date, Quantity, Donor_ID)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [Donation_ID, Donation_Date, Quantity, Donor_ID], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.status(201).send('Donation added successfully!');
    });
});

// 3. Update Donation
router.put('/:id', (req, res) => {
    const { Donation_Date, Quantity, Donor_ID } = req.body;

    const sql = `
        UPDATE Donation
        SET Donation_Date = ?, Quantity = ?, Donor_ID = ?
        WHERE Donation_ID = ?
    `;

    db.query(sql, [Donation_Date, Quantity, Donor_ID, req.params.id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Donation not found!');
        }

        res.send('Donation updated successfully!');
    });
});

// 4. Delete Donation
router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM Donation WHERE Donation_ID = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Donation not found!');
        }

        res.send('Donation deleted successfully!');
    });
});

module.exports = router;
