
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. Display All Donors
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM Donor';

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json(result);
    });
});

// 2. Insert Donor
router.post('/', (req, res) => {
    const { Donor_ID, Name, DOB, Gender, Blood_Group } = req.body;

    const sql = 'INSERT INTO Donor (Donor_ID, Name, DOB, Gender, Blood_Group) VALUES (?, ?, ?, ?, ?)';

    db.query(sql, [Donor_ID, Name, DOB, Gender, Blood_Group], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.send('Donor added successfully!');
    });
});

// 3. Update Donor
router.put('/:id', (req, res) => {
    const { Name, DOB, Gender, Blood_Group } = req.body;

    const sql = 'UPDATE Donor SET Name = ?, DOB = ?, Gender = ?, Blood_Group = ? WHERE Donor_ID = ?';

    db.query(sql, [Name, DOB, Gender, Blood_Group, req.params.id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Donor not found!');
        }

        res.send('Donor updated successfully!');
    });
});

// 4. Delete Donor
router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM Donor WHERE Donor_ID = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Donor not found!');
        }

        res.send('Donor deleted successfully!');
    });
});

module.exports = router;
