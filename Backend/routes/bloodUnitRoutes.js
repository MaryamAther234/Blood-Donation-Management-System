// bloodUnitRoutes.js
//
// Blood_Unit has NO Blood_Group column on purpose (normalization / 3NF):
// a unit's blood group is the group of the donor who gave the donation,
//     Blood_Unit.Donation_ID -> Donation.Donor_ID -> Donor.Blood_Group
// Storing it again in Blood_Unit would duplicate data that could disagree.
//
// So the "Blood group" box in the Add/Edit unit form is NOT saved. It is a
// safety check: the backend looks up the donor's real blood group and rejects
// the request if the lab technician typed a different one.
const express = require('express');
const createCrudRouter = require('../utils/crudRouter');
const db = require('../config/db');
const sendDbError = require('../utils/dbError');
const { BLOOD_GROUPS } = require('../utils/validate');

const router = express.Router();

const crud = createCrudRouter(
    'Blood_Unit',
    ['Unit_ID'],
    ['Unit_ID', 'Collection_Date', 'Expiry_Date', 'Volume_ml',
     'Status', 'Donation_ID', 'Bank_ID']
);

// GET ONE UNIT + its blood group (used to fill the Edit form)
router.get('/:Unit_ID', (req, res) => {
    const sql = `
        SELECT BU.*, D.Blood_Group
        FROM Blood_Unit BU
        JOIN Donation DN ON BU.Donation_ID = DN.Donation_ID
        JOIN Donor D     ON DN.Donor_ID   = D.Donor_ID
        WHERE BU.Unit_ID = ?
    `;

    db.query(sql, [req.params.Unit_ID], (err, result) => {
        if (err) return sendDbError(res, err);

        if (result.length === 0) {
            return res.status(404).json({ message: 'Record not found!' });
        }

        res.json(result[0]);
    });
});

// Runs before INSERT / UPDATE: does the typed blood group match the donor's?
function checkBloodGroup(req, res, next) {
    const body = req.body || {};
    const group = body.Blood_Group;

    // Not sent (e.g. API tests, status-only updates): nothing to compare
    if (group === undefined || group === null || group === '') return next();

    if (!BLOOD_GROUPS.includes(group)) {
        return res.status(400).json({
            message: `Blood group must be one of: ${BLOOD_GROUPS.join(', ')}.`
        });
    }

    let sql;
    let values;

    if (body.Donation_ID) {
        // the donation chosen in the form
        sql = `
            SELECT DN.Donation_ID, D.Blood_Group
            FROM Donation DN
            JOIN Donor D ON DN.Donor_ID = D.Donor_ID
            WHERE DN.Donation_ID = ?
        `;
        values = [body.Donation_ID];
    } else if (req.params.Unit_ID) {
        // edit without a new Donation_ID: use the unit's current donation
        sql = `
            SELECT DN.Donation_ID, D.Blood_Group
            FROM Blood_Unit BU
            JOIN Donation DN ON BU.Donation_ID = DN.Donation_ID
            JOIN Donor D     ON DN.Donor_ID   = D.Donor_ID
            WHERE BU.Unit_ID = ?
        `;
        values = [req.params.Unit_ID];
    } else {
        return next();
    }

    db.query(sql, values, (err, result) => {
        if (err) return sendDbError(res, err);

        // Unknown donation / unit: let the normal FK / 404 handling report it
        if (result.length === 0) return next();

        const actual = result[0].Blood_Group;
        if (actual !== group) {
            return res.status(400).json({
                message: `Blood group ${group} does not match donation ${result[0].Donation_ID}: that donor's blood group is ${actual}.`
            });
        }

        next();
    });
}

router.post('/', checkBloodGroup);
router.put('/:Unit_ID', checkBloodGroup);

// Everything else (list, insert, update, delete) is the shared CRUD helper.
// Blood_Group is not in the column list above, so it is never written to the table.
router.use(crud);

module.exports = router;
