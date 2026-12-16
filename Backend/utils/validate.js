// utils/validate.js
// Small helpers for checking request data BEFORE running SQL.

// Returns the names of fields that are missing or empty in the body.
function missingFields(body, fields) {
    const data = body || {};
    return fields.filter(
        (field) =>
            data[field] === undefined ||
            data[field] === null ||
            String(data[field]).trim() === ''
    );
}

// Sends a 400 response if any required field is missing. Returns true if it did.
function rejectMissing(res, body, fields) {
    const missing = missingFields(body, fields);
    if (missing.length > 0) {
        res.status(400).json({
            message: `Missing required field(s): ${missing.join(', ')}`
        });
        return true;
    }
    return false;
}

// YYYY-MM-DD check used for report date ranges
function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    return !Number.isNaN(Date.parse(value));
}

module.exports = { missingFields, rejectMissing, isValidDate };
