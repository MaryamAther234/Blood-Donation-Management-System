// utils/dbError.js
// Turns raw MySQL errors into clean HTTP responses.
// Instead of sending "ER_DUP_ENTRY: Duplicate entry ..." to the client,
// we send a short JSON message with the correct status code:
//   400 = the client sent something invalid
//   409 = conflict (duplicate / record is in use)
//   500 = real server problem (details are only printed in the server console)

function sendDbError(res, err) {
    const errno = err && err.errno;
    const sqlMessage = (err && err.sqlMessage) || '';

    // Duplicate primary key / unique value (e.g. same Donor_ID or Username)
    if (errno === 1062) {
        return res.status(409).json({
            message: 'A record with this ID or unique value already exists.'
        });
    }

    // Foreign key: the parent record does not exist (e.g. Donor_ID not found)
    if (errno === 1452) {
        return res.status(400).json({
            message: 'A related record does not exist. Check the linked ID (foreign key).'
        });
    }

    // Foreign key: other rows still depend on this record
    if (errno === 1451) {
        return res.status(409).json({
            message: 'This record is used by other records and cannot be deleted or changed.'
        });
    }

    // NOT NULL column received no value
    if (errno === 1048) {
        const match = sqlMessage.match(/Column '(.+?)' cannot be null/);
        return res.status(400).json({
            message: match ? `${match[1]} is required.` : 'A required field is missing.'
        });
    }

    // CHECK constraint failed (3819 = MySQL, 4025 = MariaDB)
    if (errno === 3819 || errno === 4025) {
        // Named constraints get their own message (names are set in Blood_Donation.sql)
        const named = {
            chk_unit_shelf_life: 'Expiry date can be at most 42 days after the collection date.',
            chk_unit_volume: 'Blood unit volume must be a multiple of 450 ml.',
            chk_recipient_phone: 'Phone must be 11 digits starting with 0, numbers only (e.g. 03001234567).'
        };
        const hit = Object.keys(named).find((name) => sqlMessage.includes(name));
        if (hit) {
            return res.status(400).json({ message: named[hit] });
        }
        return res.status(400).json({
            message: 'A value breaks a database rule (check dates, quantity, blood group or status).'
        });
    }

    // Wrong data type / date format / too long / out of range
    if ([1292, 1366, 1406, 1264, 1265, 1364].includes(errno)) {
        return res.status(400).json({
            message: 'One or more values have an invalid format or are too long.'
        });
    }

    // Error raised on purpose inside a stored procedure with SIGNAL
    if (errno === 1644) {
        return res.status(400).json({ message: sqlMessage });
    }

    // Anything else is unexpected: log the details, hide them from the client
    console.error('Unexpected error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
}

module.exports = sendDbError;
