
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const { rejectNotOneOf, BLOOD_GROUPS } = require('../utils/validate');

// 1. Donors With Donation History
router.get('/donors-with-history', (req, res) => {
    const sql = `
        SELECT *
        FROM Donor
        WHERE Donor_ID IN (
            SELECT Donor_ID
            FROM Donation
        )
    `;

    db.query(sql, (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 2. Donors Who Never Donated
router.get('/donors-without-history', (req, res) => {
    const sql = `
        SELECT *
        FROM Donor D
        WHERE NOT EXISTS (
            SELECT 1
            FROM Donation DN
            WHERE DN.Donor_ID = D.Donor_ID
        )
    `;

    db.query(sql, (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 3. Available Blood Units By Blood Group
router.get('/available-blood', (req, res) => {
    const { bloodGroup } = req.query;

    if (!bloodGroup) {
        return res.status(400).json({ message: 'bloodGroup query parameter is required (e.g. ?bloodGroup=O%2B).' });
    }

    const sql = `
        SELECT *
        FROM Blood_Unit BU
        WHERE BU.Status = 'Available'
        AND BU.Donation_ID IN (
            SELECT DN.Donation_ID
            FROM Donation DN
            JOIN Donor D
                ON DN.Donor_ID = D.Donor_ID
            WHERE D.Blood_Group = ?
        )
    `;

    if (rejectNotOneOf(res, 'bloodGroup', bloodGroup, BLOOD_GROUPS)) return;

    db.query(sql, [bloodGroup], (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 4. Blood Banks With Available Units
router.get('/banks-with-available-units', (req, res) => {
    const sql = `
        SELECT *
        FROM Blood_Bank BB
        WHERE EXISTS (
            SELECT 1
            FROM Blood_Unit BU
            WHERE BU.Bank_ID = BB.Bank_ID
            AND BU.Status = 'Available'
        )
    `;

    db.query(sql, (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 5. Blood Requests Above Average Quantity
router.get('/above-average-requests', (req, res) => {
    const sql = `
        SELECT *
        FROM Blood_Request
        WHERE Quantity > (
            SELECT AVG(Quantity)
            FROM Blood_Request
        )
    `;

    db.query(sql, (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 6. Blood Units With Passed Tests
router.get('/tested-blood-units', (req, res) => {
    const sql = `
        SELECT *
        FROM Blood_Unit BU
        WHERE EXISTS (
            SELECT 1
            FROM Blood_Test BT
            WHERE BT.Unit_ID = BU.Unit_ID
            AND BT.Result = 'Passed'
        )
    `;

    db.query(sql, (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 7. Donors With Above-Average Donation Quantity
router.get('/top-donors', (req, res) => {
    const sql = `
        SELECT
            D.Donor_ID,
            D.Name,
            SUM(DN.Quantity) AS Total_Donated
        FROM Donor D
        JOIN Donation DN
            ON D.Donor_ID = DN.Donor_ID
        GROUP BY D.Donor_ID, D.Name
        HAVING SUM(DN.Quantity) > (
            SELECT AVG(Total_Quantity)
            FROM (
                SELECT SUM(Quantity) AS Total_Quantity
                FROM Donation
                GROUP BY Donor_ID
            ) AS DonorTotals
        )
    `;

    db.query(sql, (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

// 8. Transfusions With Recipient Details
router.get('/transfusions-with-recipients', (req, res) => {
    const sql = `
        SELECT
            T.Transfusion_ID,
            T.Transfusion_Date,
            BR.Request_ID,
            R.Recipient_ID,
            R.Name AS Recipient_Name,
            R.Phone,
            R.Blood_Group
        FROM Transfusion T
        JOIN Blood_Request BR
            ON T.Request_ID = BR.Request_ID
        JOIN Recipient R
            ON BR.Recipient_ID = R.Recipient_ID
        WHERE T.Request_ID IN (
            SELECT Request_ID
            FROM Blood_Request
            WHERE Recipient_ID IN (
                SELECT Recipient_ID
                FROM Recipient
            )
        )
    `;

    db.query(sql, (err, result) => {
        if (err) return sendDbError(res, err);
        res.json(result);
    });
});

module.exports = router;
