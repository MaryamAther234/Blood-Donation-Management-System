// utils/validate.js
// ALL input rules of the API live in this one file.
//
//   1) missingFields / rejectMissing : is every required field present?
//   2) tableRules + rejectInvalid    : does every value have the right FORMAT?
//   3) crossChecks                   : do two fields agree (expiry after collection...)?
//
// These checks run BEFORE any SQL. The database rules (NOT NULL, CHECK,
// FOREIGN KEY, UNIQUE) are a second safety net behind them.

// ---------------------------------------------------------------------
// 1) REQUIRED FIELDS
// ---------------------------------------------------------------------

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

// YYYY-MM-DD and a real calendar date (rejects 2000-13-45 and 2023-02-30)
function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

// ---------------------------------------------------------------------
// 2) ALLOWED VALUES AND LIMITS  (change them here)
// ---------------------------------------------------------------------
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];
const STAFF_ROLES = ['Nurse', 'Lab Technician', 'Manager', 'Receptionist'];
const UNIT_STATUSES = ['Available', 'Reserved', 'Issued', 'Expired', 'Discarded'];
const REQUEST_STATUSES = ['Pending', 'Approved', 'Rejected', 'Fulfilled', 'Cancelled'];
// The sample data uses Passed / Failed, the frontend list uses the others
const TEST_RESULTS = ['Passed', 'Failed', 'Pending', 'Positive', 'Negative', 'Reactive', 'Non-Reactive'];

const MIN_DONOR_AGE = 18;
const MAX_DONOR_AGE = 65;

// Date windows, always counted from TODAY so nothing has to be updated by hand later.
const RECORD_WINDOW_DAYS = 365;   // donations, units, requests, tests, transfusions: at most 1 year old
const SHELF_LIFE_DAYS = 42;       // a blood unit expires at most 42 days after collection (same as SQL CHECK)
const UNIT_VOLUME_STEP = 450;     // one standard blood bag = 450 ml (same as SQL CHECK)
const UNIT_VOLUME_MAX = 900;      // so a unit is 450 or 900 ml

// "Today" with a safety margin: the server clock is UTC, but users in Pakistan
// (UTC+5) or anywhere up to UTC+14 may already be on the next calendar day.
// Without this margin, entering today's date after midnight would be rejected.
const todayText = () => new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);

// 'YYYY-MM-DD' + n days -> 'YYYY-MM-DD' (calendar arithmetic in UTC, no time-zone drift)
function addDays(text, days) {
    const [year, month, day] = text.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------
// FORMAT RULES: each returns an error message, or null when the value is fine
// ---------------------------------------------------------------------
const PERSON_NAME = /^\p{L}[\p{L} .'-]{1,99}$/u;
const PLACE_TEXT = /^[\p{L}\p{N} .,'&()/#:+-]+$/u;
const ID_TEXT = /^[A-Za-z0-9_-]+$/;
const PHONE = /^\+?[0-9][0-9 -]{5,18}[0-9]$/;
// Pakistani number, digits only: 11 digits starting with 0 (03001234567, 04211110001)
const PK_PHONE = /^0[0-9]{10}$/;
const USERNAME = /^[A-Za-z0-9._@+-]+$/;
const hasLetter = (value) => /\p{L}/u.test(value);

const rules = {
    // Record IDs such as D001, RCP001, TU1: letters, digits, - and _ only
    id: (label, max = 10) => (value) =>
        ID_TEXT.test(value) && value.length <= max
            ? null
            : `${label} may contain only letters, numbers, "-" and "_" (no spaces), up to ${max} characters.`,

    // Names of people: letters, spaces and . ' -   (no digits, no symbols)
    personName: (label) => (value) =>
        PERSON_NAME.test(value)
            ? null
            : `${label} must contain letters only (no digits or symbols) and be 2-100 characters long.`,

    // Names of hospitals / blood banks: may have digits, but need letters
    placeName: (label) => (value) =>
        PLACE_TEXT.test(value) && hasLetter(value) && value.length >= 2 && value.length <= 100
            ? null
            : `${label} must contain letters (it cannot be only numbers) and be 2-100 characters long.`,

    address: (label) => (value) =>
        PLACE_TEXT.test(value) && hasLetter(value) && value.length >= 5 && value.length <= 200
            ? null
            : `${label} must be 5-200 characters, contain letters, and not contain unusual symbols.`,

    // Free text such as qualification, department, test type
    shortText: (label) => (value) =>
        PLACE_TEXT.test(value) && hasLetter(value) && value.length >= 2 && value.length <= 100
            ? null
            : `${label} must contain letters (it cannot be only numbers) and be 2-100 characters long.`,

    phone: (label) => (value) =>
        PHONE.test(value)
            ? null
            : `${label} must be a valid phone number (digits only, optional + at the start, 7-20 characters).`,

    pkPhone: (label) => (value) =>
        PK_PHONE.test(value)
            ? null
            : `${label} must be 11 digits starting with 0, numbers only (e.g. 03001234567).`,

    username: (label) => (value) =>
        USERNAME.test(value) && value.length >= 3 && value.length <= 50
            ? null
            : `${label} must be 3-50 characters with no spaces (letters, numbers and . _ @ + - only).`,

    oneOf: (label, list) => (value) =>
        list.includes(value) ? null : `${label} must be one of: ${list.join(', ')}.`,

    // Numbers such as quantity or volume (ml): positive, max 2 decimals, within a range
    amount: (label, min, max) => (value) => {
        if (!/^\d+(\.\d{1,2})?$/.test(value)) {
            return `${label} must be a positive number.`;
        }
        const number = Number(value);
        return number >= min && number <= max
            ? null
            : `${label} must be between ${min} and ${max} ml.`;
    },

    validDate: (label) => (value) =>
        isValidDate(value) ? null : `${label} must be a valid date (YYYY-MM-DD).`,

    // A real-world record date: not in the future and at most RECORD_WINDOW_DAYS old
    recentDate: (label) => (value) => {
        if (!isValidDate(value)) return `${label} must be a valid date (YYYY-MM-DD).`;
        const today = todayText();
        const earliest = addDays(today, -RECORD_WINDOW_DAYS);
        if (value > today) return `${label} cannot be in the future.`;
        if (value < earliest) return `${label} cannot be more than 1 year ago (earliest ${earliest}).`;
        return null;
    },

    // Expiry on its own (the exact range vs. collection date is in crossChecks):
    // a unit collected in the last year expires within SHELF_LIFE_DAYS of today at the latest.
    // This blocks years like 5555 even when only Expiry_Date is sent.
    expiryDate: (label) => (value) => {
        if (!isValidDate(value)) return `${label} must be a valid date (YYYY-MM-DD).`;
        const today = todayText();
        const earliest = addDays(today, -RECORD_WINDOW_DAYS + 1);
        const latest = addDays(today, SHELF_LIFE_DAYS);
        return value >= earliest && value <= latest
            ? null
            : `${label} must be between ${earliest} and ${latest}.`;
    },

    // Blood unit volume: whole bags of 450 ml
    unitVolume: (label) => (value) => {
        const number = Number(value);
        return /^\d+(\.0{1,2})?$/.test(value) && number > 0 && number <= UNIT_VOLUME_MAX && number % UNIT_VOLUME_STEP === 0
            ? null
            : `${label} must be a multiple of ${UNIT_VOLUME_STEP} ml (${UNIT_VOLUME_STEP} or ${UNIT_VOLUME_MAX}).`;
    },

    // A date that already happened (or is today)
    pastDate: (label) => (value) => {
        if (!isValidDate(value)) return `${label} must be a valid date (YYYY-MM-DD).`;
        return value > todayText() ? `${label} cannot be in the future.` : null;
    },

    donorBirthDate: (label) => (value) => {
        if (!isValidDate(value)) return `${label} must be a valid date (YYYY-MM-DD).`;
        if (value > todayText()) return `${label} cannot be in the future.`;

        const [year, month, day] = value.split('-').map(Number);
        const today = new Date();
        let age = today.getUTCFullYear() - year;
        const hadBirthday =
            today.getUTCMonth() + 1 > month ||
            (today.getUTCMonth() + 1 === month && today.getUTCDate() >= day);
        if (!hadBirthday) age--;

        return age >= MIN_DONOR_AGE && age <= MAX_DONOR_AGE
            ? null
            : `Donor must be between ${MIN_DONOR_AGE} and ${MAX_DONOR_AGE} years old.`;
    }
};

// ---------------------------------------------------------------------
// WHICH COLUMN OF WHICH TABLE FOLLOWS WHICH RULE
// (keys are the table names used by the routes)
// ---------------------------------------------------------------------
const tableRules = {
    Blood_Bank: {
        Bank_ID: rules.id('Bank ID'),
        Name: rules.placeName('Name'),
        Address: rules.address('Address'),
        Phone: rules.phone('Phone')
    },
    Donor: {
        Donor_ID: rules.id('Donor ID'),
        Name: rules.personName('Name'),
        DOB: rules.donorBirthDate('Date of birth'),
        Gender: rules.oneOf('Gender', GENDERS),
        Blood_Group: rules.oneOf('Blood group', BLOOD_GROUPS)
    },
    Staff: {
        Staff_ID: rules.id('Staff ID'),
        Name: rules.personName('Name'),
        Role: rules.oneOf('Role', STAFF_ROLES),
        Supervisor_ID: rules.id('Supervisor ID')
    },
    Recipient: {
        Recipient_ID: rules.id('Recipient ID'),
        Name: rules.personName('Name'),
        Phone: rules.pkPhone('Phone'),
        Blood_Group: rules.oneOf('Blood group', BLOOD_GROUPS)
    },
    Hospital: {
        Hospital_ID: rules.id('Hospital ID'),
        Hospital_Name: rules.placeName('Hospital name'),
        Address: rules.address('Address'),
        Phone: rules.phone('Phone')
    },
    Donation: {
        Donation_ID: rules.id('Donation ID'),
        Donation_Date: rules.recentDate('Donation date'),
        Quantity: rules.amount('Quantity', 50, 1000),
        Donor_ID: rules.id('Donor ID')
    },
    Donor_Phone: {
        Donor_ID: rules.id('Donor ID'),
        Phone_No: rules.phone('Phone number')
    },
    Staff_Phone: {
        Staff_ID: rules.id('Staff ID'),
        Phone_No: rules.phone('Phone number')
    },
    Voluntary_Donor: {
        Donor_ID: rules.id('Donor ID'),
        Volunteer_ID: rules.id('Volunteer ID', 20)
    },
    Replacement_Donor: {
        Donor_ID: rules.id('Donor ID'),
        Ref_Document: rules.shortText('Reference document')
    },
    Nurse: {
        Staff_ID: rules.id('Staff ID'),
        Qualification: rules.shortText('Qualification')
    },
    Lab_Technician: {
        Staff_ID: rules.id('Staff ID'),
        Lab_Specialty: rules.shortText('Lab specialty')
    },
    Manager: {
        Staff_ID: rules.id('Staff ID'),
        Department: rules.shortText('Department')
    },
    Reception: {
        Staff_ID: rules.id('Staff ID')
    },
    Blood_Unit: {
        Unit_ID: rules.id('Unit ID'),
        Collection_Date: rules.recentDate('Collection date'),
        Expiry_Date: rules.expiryDate('Expiry date'),
        Volume_ml: rules.unitVolume('Volume'),
        // Not a column of Blood_Unit: checked against the donor in bloodUnitRoutes.js
        Blood_Group: rules.oneOf('Blood group', BLOOD_GROUPS),
        Status: rules.oneOf('Status', UNIT_STATUSES),
        Donation_ID: rules.id('Donation ID'),
        Bank_ID: rules.id('Bank ID')
    },
    Blood_Request: {
        Request_ID: rules.id('Request ID'),
        Request_Date: rules.recentDate('Request date'),
        Status: rules.oneOf('Status', REQUEST_STATUSES),
        Quantity: rules.amount('Quantity', 50, 10000),
        Blood_Group: rules.oneOf('Blood group', BLOOD_GROUPS),
        Recipient_ID: rules.id('Recipient ID'),
        Hospital_ID: rules.id('Hospital ID')
    },
    Blood_Test: {
        Test_ID: rules.id('Test ID'),
        Test_Date: rules.recentDate('Test date'),
        Test_Type: rules.shortText('Test type'),
        Result: rules.oneOf('Result', TEST_RESULTS),
        Unit_ID: rules.id('Unit ID'),
        Staff_ID: rules.id('Staff ID')
    },
    Transfusion: {
        Transfusion_ID: rules.id('Transfusion ID'),
        Transfusion_Date: rules.recentDate('Transfusion date'),
        Request_ID: rules.id('Request ID')
    },
    Transfusion_Unit: {
        Transfusion_ID: rules.id('Transfusion ID'),
        Unit_ID: rules.id('Unit ID'),
        Quantity_ml: rules.amount('Quantity', 10, 1000)
    },
    Allocates: {
        Staff_ID: rules.id('Staff ID'),
        Request_ID: rules.id('Request ID'),
        Unit_ID: rules.id('Unit ID')
    },
    // Login accounts (Users table / staff onboarding)
    Users: {
        Username: rules.username('Username'),
        Staff_ID: rules.id('Staff ID')
    },
    Onboard: {
        Role_Detail: rules.shortText('Role detail')
    }
};

// ---------------------------------------------------------------------
// 3) RULES THAT COMPARE TWO FIELDS
// ---------------------------------------------------------------------
const crossChecks = {
    Blood_Unit: (data) => {
        const { Collection_Date: start, Expiry_Date: end } = data;
        if (isValidDate(start) && isValidDate(end)) {
            if (end <= start) return 'Expiry date must be after the collection date.';
            const latest = addDays(start, SHELF_LIFE_DAYS);
            if (end > latest) {
                return `Expiry date can be at most ${SHELF_LIFE_DAYS} days after collection (latest ${latest}).`;
            }
        }
        return null;
    },
    Staff: (data) => {
        if (data.Supervisor_ID && data.Supervisor_ID === data.Staff_ID) {
            return 'A staff member cannot be their own supervisor.';
        }
        return null;
    }
};

const isEmpty = (value) =>
    value === undefined || value === null || String(value).trim() === '';

// Checks every field that was sent. Returns a list of error messages.
// Fields that are missing are NOT reported here (see rejectMissing and the
// database NOT NULL rules); an empty optional field is simply skipped.
function formatErrors(table, body) {
    const data = body || {};
    const errors = [];

    for (const [column, check] of Object.entries(tableRules[table] || {})) {
        if (isEmpty(data[column])) continue;
        const error = check(String(data[column]).trim());
        if (error) errors.push(error);
    }

    if (errors.length === 0 && crossChecks[table]) {
        const error = crossChecks[table](data);
        if (error) errors.push(error);
    }
    return errors;
}

// Sends a 400 response if any value has a wrong format. Returns true if it did.
function rejectInvalid(res, table, body) {
    const errors = formatErrors(table, body);
    if (errors.length > 0) {
        res.status(400).json({ message: errors.join(' ') });
        return true;
    }
    return false;
}

// Checks one query-string value against an allowed list (search filters)
function rejectNotOneOf(res, label, value, list) {
    if (value !== undefined && value !== '' && !list.includes(value)) {
        res.status(400).json({ message: `${label} must be one of: ${list.join(', ')}.` });
        return true;
    }
    return false;
}

module.exports = {
    missingFields,
    rejectMissing,
    isValidDate,
    formatErrors,
    rejectInvalid,
    rejectNotOneOf,
    BLOOD_GROUPS,
    REQUEST_STATUSES,
    UNIT_STATUSES
};
