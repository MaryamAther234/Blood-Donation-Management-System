
const express = require('express');
const router = express.Router();

console.log('Blood Bank Routes File Loaded');
const db = require('../config/db');

// 1. Display Blood Banks
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM Blood_Bank';

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json(result);
    });
});

// 2. Insert Blood Bank
router.post('/', (req, res) => {
    const { Bank_ID, Name, Address, Phone } = req.body;

    const sql = `
        INSERT INTO Blood_Bank
        (Bank_ID, Name, Address, Phone)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [Bank_ID, Name, Address, Phone], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.status(201).send('Blood bank added successfully!');
    });
});

// 3. Update Blood Bank
router.put('/:id', (req, res) => {
    const { Name, Address, Phone } = req.body;

    const sql = `
        UPDATE Blood_Bank
        SET Name = ?, Address = ?, Phone = ?
        WHERE Bank_ID = ?
    `;

    db.query(sql, [Name, Address, Phone, req.params.id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Blood bank not found!');
        }

        res.send('Blood bank updated successfully!');
    });
});

// 4. Delete Blood Bank
router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM Blood_Bank WHERE Bank_ID = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Blood bank not found!');
        }

        res.send('Blood bank deleted successfully!');
    });
});

module.exports = router;
