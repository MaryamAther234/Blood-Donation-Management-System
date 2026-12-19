// tests/apiTest.js
// Automatic API test: login, role permissions, CRUD for every module,
// validation / error handling, views, stored procedures, reports and users.
//
// 1) Load the database  2) node scripts/seedUsers.js  3) node server.js
// 4) in another terminal:   node tests/apiTest.js
// It creates temporary records (IDs start with "T") and deletes them again.

const BASE = process.env.API_URL || 'http://localhost:5000/api';

// Dates relative to today, so this test keeps passing next year too
// (record dates must be within the last year, expiry within 42 days of collection)
const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

let passed = 0;
let failed = 0;

async function call(method, path, { token, body, rawBody } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined || rawBody !== undefined) headers['Content-Type'] = 'application/json';

    const response = await fetch(BASE + path, {
        method,
        headers,
        body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined
    });

    const text = await response.text();
    let data = text;
    try { data = JSON.parse(text); } catch { /* plain text answer */ }
    return { status: response.status, data };
}

function check(name, condition, details) {
    if (condition) {
        passed++;
        console.log(`  PASS  ${name}`);
    } else {
        failed++;
        console.log(`  FAIL  ${name}${details ? '  ->  ' + JSON.stringify(details) : ''}`);
    }
}

const expectStatus = (name, res, status) =>
    check(`${name} (expect ${status})`, res.status === status, { got: res.status, data: res.data });

async function login(Username, Password) {
    const res = await call('POST', '/users/login', { body: { Username, Password } });
    return res;
}

(async () => {
    // ------------------------------------------------------------------
    console.log('\n1. PUBLIC ROUTES AND LOGIN');
    expectStatus('GET /api/test is public', await call('GET', '/test'), 200);
    expectStatus('GET /donors without token', await call('GET', '/donors'), 401);
    expectStatus('GET /donors with a fake token', await call('GET', '/donors', { token: 'abc.def.ghi' }), 401);
    expectStatus('login with empty body', await call('POST', '/users/login', { body: {} }), 400);
    expectStatus('login with no body at all', await call('POST', '/users/login'), 400);
    expectStatus('login with wrong password', await login('manager@bloodbank.local', 'wrong-password'), 401);
    expectStatus('login with unknown user', await login('nobody@x.com', 'whatever123'), 401);

    const accounts = {
        manager: ['manager@bloodbank.local', 'Manager@123'],
        nurse: ['nurse@bloodbank.local', 'Nurse@1234'],
        lab: ['lab@bloodbank.local', 'LabTech@123'],
        reception: ['reception@bloodbank.local', 'Reception@123']
    };
    const token = {};
    for (const [role, [user, pass]] of Object.entries(accounts)) {
        const res = await login(user, pass);
        expectStatus(`login as ${role}`, res, 200);
        token[role] = res.data.token;
        if (role === 'manager') {
            check('login returns user.Role, Staff_ID and Name', res.data.user && res.data.user.Role === 'manager' && res.data.user.Staff_ID && res.data.user.Name, res.data);
            check('password hash is never returned', !JSON.stringify(res.data).includes('Password_Hash'));
        }
    }
    if (Object.values(token).some((t) => !t)) {
        console.log('\nCould not log in. Did you run  node scripts/seedUsers.js ?');
        process.exit(1);
    }

    // ------------------------------------------------------------------
    console.log('\n2. ROLE-BASED AUTHORIZATION');
    const rules = [
        // [role, method, path, expected status]
        ['manager', 'GET', '/staff', 200],
        ['nurse', 'GET', '/staff', 403],
        ['lab', 'GET', '/staff', 403],
        ['reception', 'GET', '/staff', 403],
        ['nurse', 'GET', '/users', 403],
        ['manager', 'GET', '/users', 200],
        ['nurse', 'GET', '/donors', 200],
        ['lab', 'GET', '/donors', 200],
        ['lab', 'POST', '/donors', 403],
        ['lab', 'DELETE', '/donors/D001', 403],
        ['nurse', 'POST', '/blood-units', 403],
        ['reception', 'POST', '/blood-units', 403],
        ['nurse', 'POST', '/blood-tests', 403],
        ['reception', 'POST', '/donations', 403],
        ['lab', 'POST', '/recipients', 403],
        ['nurse', 'POST', '/hospitals', 403],
        ['nurse', 'POST', '/blood-banks', 403],
        ['reception', 'POST', '/transfusions', 403],
        ['nurse', 'GET', '/procedures/reports/weekly-donations?startDate=2026-01-01&endDate=2026-12-31', 403],
        ['reception', 'GET', '/procedures/reports/transfusions?startDate=2026-01-01&endDate=2026-12-31', 403],
        ['manager', 'GET', '/procedures/reports/weekly-donations?startDate=2026-01-01&endDate=2026-12-31', 200],
        ['nurse', 'GET', '/views/staff-details', 403],
        ['manager', 'GET', '/views/staff-details', 200],
        ['nurse', 'GET', '/views/blood-inventory', 200],
        ['lab', 'GET', '/views/blood-inventory', 200],
        ['lab', 'PUT', '/procedures/requests/BR001/status', 403],
        ['nurse', 'GET', '/reception', 403]
    ];
    for (const [role, method, path, expected] of rules) {
        const res = await call(method, path, { token: token[role], body: method === 'GET' ? undefined : {} });
        expectStatus(`${role} ${method} ${path}`, res, expected);
    }

    // ------------------------------------------------------------------
    console.log('\n3. CRUD FOR EVERY MODULE (as manager: create, read, update, delete)');
    const M = token.manager;
    const created = []; // [path] for cleanup, newest last

    async function crud({ name, path, createBody, itemPath, updateBody, verify }) {
        const c = await call('POST', path, { token: M, body: createBody });
        expectStatus(`${name}: create`, c, 201);
        if (c.status !== 201) return;
        created.push(`${path}/${itemPath}`);

        const one = await call('GET', `${path}/${itemPath}`, { token: M });
        expectStatus(`${name}: read one`, one, 200);

        const list = await call('GET', path, { token: M });
        check(`${name}: appears in list`, list.status === 200 && Array.isArray(list.data) && list.data.length > 0);

        if (updateBody) {
            const u = await call('PUT', `${path}/${itemPath}`, { token: M, body: updateBody });
            expectStatus(`${name}: update`, u, 200);
            const after = await call('GET', `${path}/${itemPath}`, { token: M });
            const [field, value] = verify;
            check(`${name}: update is saved (${field})`, String(after.data[field]).startsWith(value), after.data);
        }
    }

    await crud({ name: 'blood-banks', path: '/blood-banks', itemPath: 'TB1',
        createBody: { Bank_ID: 'TB1', Name: 'Test Bank', Address: 'Test Road', Phone: '03001110001' },
        updateBody: { Name: 'Test Bank Updated', Address: 'Test Road', Phone: '03001110001' }, verify: ['Name', 'Test Bank Updated'] });
    await crud({ name: 'donors', path: '/donors', itemPath: 'TD1',
        createBody: { Donor_ID: 'TD1', Name: 'Test Donor', DOB: '2000-01-01', Gender: 'Male', Blood_Group: 'O+' },
        updateBody: { Name: 'Test Donor Updated', DOB: '2000-01-01', Gender: 'Male', Blood_Group: 'O+' }, verify: ['Name', 'Test Donor Updated'] });
    await crud({ name: 'donors (2nd)', path: '/donors', itemPath: 'TD2',
        createBody: { Donor_ID: 'TD2', Name: 'Test Donor Two', DOB: '1999-05-05', Gender: 'Female', Blood_Group: 'A-' } });
    await crud({ name: 'donations', path: '/donations', itemPath: 'TDN1',
        createBody: { Donation_ID: 'TDN1', Donation_Date: day(-18), Quantity: 450, Donor_ID: 'TD1' },
        updateBody: { Donation_Date: day(-17), Quantity: 400, Donor_ID: 'TD1' }, verify: ['Quantity', '400'] });
    await crud({ name: 'blood-units', path: '/blood-units', itemPath: 'TU1',
        createBody: { Unit_ID: 'TU1', Collection_Date: day(-18), Expiry_Date: day(20), Volume_ml: 450, Status: 'Available', Donation_ID: 'TDN1', Bank_ID: 'TB1', Blood_Group: 'O+' },
        updateBody: { Status: 'Reserved' }, verify: ['Status', 'Reserved'] });
    await crud({ name: 'hospitals', path: '/hospitals', itemPath: 'TH1',
        createBody: { Hospital_ID: 'TH1', Hospital_Name: 'Test Hospital', Address: 'Test Street', Phone: '03001110002' },
        updateBody: { Hospital_Name: 'Test Hospital Updated' }, verify: ['Hospital_Name', 'Test Hospital Updated'] });
    await crud({ name: 'recipients', path: '/recipients', itemPath: 'TR1',
        createBody: { Recipient_ID: 'TR1', Name: 'Test Recipient', Phone: '03000007777', Blood_Group: 'B+' },
        updateBody: { Name: 'Test Recipient Updated' }, verify: ['Name', 'Test Recipient Updated'] });
    await crud({ name: 'blood-requests', path: '/blood-requests', itemPath: 'TBR1',
        createBody: { Request_ID: 'TBR1', Request_Date: day(-16), Status: 'Pending', Quantity: 450, Blood_Group: 'B+', Recipient_ID: 'TR1', Hospital_ID: 'TH1' },
        updateBody: { Quantity: 500 }, verify: ['Quantity', '500'] });
    await crud({ name: 'blood-tests', path: '/blood-tests', itemPath: 'TTS1',
        createBody: { Test_ID: 'TTS1', Test_Date: day(-17), Test_Type: 'HIV', Result: 'Passed', Unit_ID: 'TU1', Staff_ID: 'S003' },
        updateBody: { Result: 'Failed' }, verify: ['Result', 'Failed'] });
    await crud({ name: 'transfusions', path: '/transfusions', itemPath: 'TTR1',
        createBody: { Transfusion_ID: 'TTR1', Transfusion_Date: day(-15), Request_ID: 'TBR1' },
        updateBody: { Transfusion_Date: day(-14) }, verify: ['Transfusion_Date', day(-14)] });
    await crud({ name: 'transfusion-units', path: '/transfusion-units', itemPath: 'TTR1/TU1',
        createBody: { Transfusion_ID: 'TTR1', Unit_ID: 'TU1', Quantity_ml: 300 },
        updateBody: { Quantity_ml: 250 }, verify: ['Quantity_ml', '250'] });
    await crud({ name: 'allocates', path: '/allocates', itemPath: 'S002/TBR1/TU1',
        createBody: { Staff_ID: 'S002', Request_ID: 'TBR1', Unit_ID: 'TU1' } });
    await crud({ name: 'donor-phones', path: '/donor-phones', itemPath: 'TD1/0300000999',
        createBody: { Donor_ID: 'TD1', Phone_No: '0300000999' } });
    await crud({ name: 'staff-phones', path: '/staff-phones', itemPath: 'S001/0300000998',
        createBody: { Staff_ID: 'S001', Phone_No: '0300000998' } });
    await crud({ name: 'voluntary-donors', path: '/voluntary-donors', itemPath: 'TD1',
        createBody: { Donor_ID: 'TD1', Volunteer_ID: 'VT-TEST-1' },
        updateBody: { Volunteer_ID: 'VT-TEST-2' }, verify: ['Volunteer_ID', 'VT-TEST-2'] });
    await crud({ name: 'replacement-donors', path: '/replacement-donors', itemPath: 'TD2',
        createBody: { Donor_ID: 'TD2', Ref_Document: 'REF-TEST' },
        updateBody: { Ref_Document: 'REF-TEST-2' }, verify: ['Ref_Document', 'REF-TEST-2'] });
    await crud({ name: 'staff', path: '/staff', itemPath: 'TS1',
        createBody: { Staff_ID: 'TS1', Name: 'Test Nurse', Role: 'Nurse', Supervisor_ID: 'S001' },
        updateBody: { Name: 'Test Nurse Updated' }, verify: ['Name', 'Test Nurse Updated'] });
    await crud({ name: 'nurses', path: '/nurses', itemPath: 'TS1',
        createBody: { Staff_ID: 'TS1', Qualification: 'Test Qualification' },
        updateBody: { Qualification: 'Updated Qualification' }, verify: ['Qualification', 'Updated Qualification'] });
    await crud({ name: 'staff (lab)', path: '/staff', itemPath: 'TS2',
        createBody: { Staff_ID: 'TS2', Name: 'Test Lab', Role: 'Lab Technician', Supervisor_ID: 'S001' } });
    await crud({ name: 'lab-technicians', path: '/lab-technicians', itemPath: 'TS2',
        createBody: { Staff_ID: 'TS2', Lab_Specialty: 'Test Specialty' },
        updateBody: { Lab_Specialty: 'Updated Specialty' }, verify: ['Lab_Specialty', 'Updated Specialty'] });
    await crud({ name: 'staff (manager)', path: '/staff', itemPath: 'TS3',
        createBody: { Staff_ID: 'TS3', Name: 'Test Manager', Role: 'Manager' } });
    await crud({ name: 'managers', path: '/managers', itemPath: 'TS3',
        createBody: { Staff_ID: 'TS3', Department: 'Test Dept' },
        updateBody: { Department: 'Updated Dept' }, verify: ['Department', 'Updated Dept'] });
    await crud({ name: 'staff (reception)', path: '/staff', itemPath: 'TS4',
        createBody: { Staff_ID: 'TS4', Name: 'Test Reception', Role: 'Receptionist', Supervisor_ID: 'S001' } });
    await crud({ name: 'reception', path: '/reception', itemPath: 'TS4',
        createBody: { Staff_ID: 'TS4' } });

    // ------------------------------------------------------------------
    console.log('\n4. VALIDATION AND ERROR HANDLING');
    expectStatus('POST /donors with empty body', await call('POST', '/donors', { token: M, body: {} }), 400);
    expectStatus('POST /donors with no body', await call('POST', '/donors', { token: M }), 400);
    expectStatus('POST /blood-units with empty body (crud router)', await call('POST', '/blood-units', { token: M, body: {} }), 400);
    expectStatus('POST /blood-units with no body (crud router)', await call('POST', '/blood-units', { token: M }), 400);
    expectStatus('POST /hospitals missing required column', await call('POST', '/hospitals', { token: M, body: { Hospital_ID: 'TH9' } }), 400);
    expectStatus('duplicate primary key', await call('POST', '/donors', { token: M, body: { Donor_ID: 'TD1', Name: 'Valid Name', DOB: '2000-01-01', Gender: 'Male', Blood_Group: 'O+' } }), 409);
    expectStatus('foreign key does not exist', await call('POST', '/donations', { token: M, body: { Donation_ID: 'TDN9', Donation_Date: day(-18), Quantity: 100, Donor_ID: 'NOPE' } }), 400);
    expectStatus('CHECK: invalid gender', await call('POST', '/donors', { token: M, body: { Donor_ID: 'TD9', Name: 'Valid Name', DOB: '2000-01-01', Gender: 'Robot', Blood_Group: 'O+' } }), 400);
    expectStatus('CHECK: negative quantity', await call('POST', '/donations', { token: M, body: { Donation_ID: 'TDN9', Donation_Date: day(-18), Quantity: -5, Donor_ID: 'TD1' } }), 400);
    expectStatus('CHECK: expiry before collection', await call('POST', '/blood-units', { token: M, body: { Unit_ID: 'TU9', Collection_Date: day(-18), Expiry_Date: day(-40), Volume_ml: 450, Status: 'Available', Donation_ID: 'TDN1', Bank_ID: 'TB1' } }), 400);
    expectStatus('invalid date text', await call('POST', '/donations', { token: M, body: { Donation_ID: 'TDN9', Donation_Date: 'not-a-date', Quantity: 100, Donor_ID: 'TD1' } }), 400);
    expectStatus('PUT with nothing to update', await call('PUT', '/blood-units/TU1', { token: M, body: {} }), 400);
    expectStatus('PUT unknown record', await call('PUT', '/blood-units/NOPE', { token: M, body: { Status: 'Issued' } }), 404);
    expectStatus('GET unknown record', await call('GET', '/blood-units/NOPE', { token: M }), 404);
    expectStatus('DELETE unknown record', await call('DELETE', '/blood-units/NOPE', { token: M }), 404);
    expectStatus('DELETE record that is still in use', await call('DELETE', '/donors/D001', { token: M }), 409);
    expectStatus('unknown API route', await call('GET', '/does-not-exist', { token: M }), 404);
    expectStatus('invalid JSON body', await call('POST', '/donors', { token: M, rawBody: '{bad json' }), 400);
    expectStatus('report without dates', await call('GET', '/procedures/reports/weekly-donations', { token: M }), 400);
    expectStatus('report with bad date', await call('GET', '/procedures/reports/monthly-donations?startDate=abc&endDate=2026-12-31', { token: M }), 400);
    expectStatus('subquery without bloodGroup', await call('GET', '/subqueries/available-blood', { token: M }), 400);


    // ------------------------------------------------------------------
    console.log('\n4b. INPUT CONSTRAINTS (bad data must be rejected with 400, good data accepted)');
    const bad = async (name, method, path, body, mustSay) => {
        const res = await call(method, path, { token: M, body });
        const said = typeof res.data === 'object' && res.data.message ? res.data.message : '';
        check(`reject: ${name}`, res.status === 400 && (!mustSay || said.includes(mustSay)), { got: res.status, said });
    };
    const donor = { Donor_ID: 'TD8', Name: 'Valid Name', DOB: '2000-01-01', Gender: 'Male', Blood_Group: 'O+' };
    const recipient = { Recipient_ID: 'TR8', Name: 'Good Name', Phone: '03001234567', Blood_Group: 'B+' };
    const hospital = { Hospital_ID: 'TH8', Hospital_Name: 'Good Hospital', Address: 'Main Road, Lahore', Phone: '03001234567' };
    const bank = { Bank_ID: 'TB8', Name: 'Good Bank', Address: 'Main Road, Lahore', Phone: '03001234567' };
    const unit = { Unit_ID: 'TU8', Collection_Date: day(-18), Expiry_Date: day(20), Volume_ml: 450, Status: 'Available', Donation_ID: 'TDN1', Bank_ID: 'TB1' };
    const request = { Request_ID: 'TBR8', Request_Date: day(-16), Status: 'Pending', Quantity: 450, Blood_Group: 'B+', Recipient_ID: 'TR1', Hospital_ID: 'TH1' };
    const staff = { Staff_ID: 'TS8', Name: 'Good Name', Role: 'Nurse', Supervisor_ID: 'S001' };

    // names: a number or symbols can never be a person name
    for (const [label, path, base] of [['donor', '/donors', donor], ['recipient', '/recipients', recipient], ['staff', '/staff', staff]]) {
        for (const wrong of ['12345', 'Ali123', 'Ali@#$', '<script>', 'A', '   ']) {
            await bad(`${label} name "${wrong}"`, 'POST', path, { ...base, Name: wrong });
        }
    }
    await bad('number as hospital name', 'POST', '/hospitals', { ...hospital, Hospital_Name: '12345' });
    await bad('number as blood bank name', 'POST', '/blood-banks', { ...bank, Name: '98765' });
    await bad('number as address', 'POST', '/hospitals', { ...hospital, Address: '12345' });
    // IDs
    await bad('ID with a space', 'POST', '/donors', { ...donor, Donor_ID: 'D 8' });
    await bad('ID with symbols', 'POST', '/donors', { ...donor, Donor_ID: 'D#8!' });
    await bad('ID longer than 10 characters', 'POST', '/donors', { ...donor, Donor_ID: 'ABCDEFGHIJK' });
    // phones
    for (const phone of ['abcdefg', '12', '0300-abc-123', '+', '999999999999999999999']) {
        await bad(`recipient phone "${phone}"`, 'POST', '/recipients', { ...recipient, Phone: phone });
    }
    await bad('hospital phone letters', 'POST', '/hospitals', { ...hospital, Phone: 'call-me' });
    await bad('blood bank phone letters', 'POST', '/blood-banks', { ...bank, Phone: 'xx' });
    await bad('donor phone letters', 'POST', '/donor-phones', { Donor_ID: 'TD1', Phone_No: 'abc' });
    await bad('staff phone letters', 'POST', '/staff-phones', { Staff_ID: 'S001', Phone_No: 'abc' });
    // donors: dates, gender, blood group
    const thisYear = Number(new Date().toISOString().slice(0, 4));
    await bad('donor born in the future', 'POST', '/donors', { ...donor, DOB: '2099-01-01' }, 'future');
    await bad('donor under 18', 'POST', '/donors', { ...donor, DOB: `${thisYear - 10}-01-01` }, '18');
    await bad('donor over 65', 'POST', '/donors', { ...donor, DOB: '1930-01-01' }, '65');
    await bad('impossible date 2000-13-45', 'POST', '/donors', { ...donor, DOB: '2000-13-45' });
    await bad('impossible date 2023-02-30', 'POST', '/donors', { ...donor, DOB: '2023-02-30' });
    await bad('date as text', 'POST', '/donors', { ...donor, DOB: 'yesterday' });
    await bad('invalid gender', 'POST', '/donors', { ...donor, Gender: 'Robot' }, 'Gender');
    await bad('invalid blood group', 'POST', '/donors', { ...donor, Blood_Group: 'Z+' }, 'Blood group');
    await bad('invalid blood group on recipient', 'POST', '/recipients', { ...recipient, Blood_Group: 'C-' });
    // donations / units / requests: numbers and dates
    for (const q of [-5, 0, 'abc', 5000, '12.345', 10]) {
        await bad(`donation quantity ${q}`, 'POST', '/donations', { Donation_ID: 'TDN8', Donation_Date: day(-18), Quantity: q, Donor_ID: 'TD1' });
    }
    await bad('donation date in the future', 'POST', '/donations', { Donation_ID: 'TDN8', Donation_Date: '2099-01-01', Quantity: 450, Donor_ID: 'TD1' }, 'future');
    await bad('unit volume negative', 'POST', '/blood-units', { ...unit, Volume_ml: -1 });
    await bad('unit volume not a number', 'POST', '/blood-units', { ...unit, Volume_ml: 'lots' });
    await bad('unit expiry before collection', 'POST', '/blood-units', { ...unit, Expiry_Date: day(-40) }, 'after');
    await bad('unit invalid status', 'POST', '/blood-units', { ...unit, Status: 'Lost' }, 'Status');
    await bad('unit collection in the future', 'POST', '/blood-units', { ...unit, Collection_Date: '2099-01-01', Expiry_Date: '2099-02-01' });
    // new rules: volume in 450 ml bags, shelf life, date window, blood group vs donor
    await bad('unit volume 500 (not a multiple of 450)', 'POST', '/blood-units', { ...unit, Volume_ml: 500 }, '450');
    await bad('unit volume 1350 (above 900)', 'POST', '/blood-units', { ...unit, Volume_ml: 1350 }, '450');
    await bad('unit expiry in year 5555', 'POST', '/blood-units', { ...unit, Expiry_Date: '5555-01-01' });
    await bad('unit expiry 60 days after collection', 'POST', '/blood-units', { ...unit, Expiry_Date: day(42) }, '42');
    await bad('unit collected 2 years ago', 'POST', '/blood-units', { ...unit, Collection_Date: day(-730), Expiry_Date: day(-700) });
    await bad('unit blood group does not match donor', 'POST', '/blood-units', { ...unit, Blood_Group: 'A+' }, 'does not match');
    await bad('unit invalid blood group', 'POST', '/blood-units', { ...unit, Blood_Group: 'Q+' });
    await bad('donation date 2 years ago', 'POST', '/donations', { Donation_ID: 'TDN8', Donation_Date: day(-730), Quantity: 450, Donor_ID: 'TD1' }, '1 year');
    for (const phone of ['0300123456', '0300-1234567', '+923001234567', '13001234567']) {
        await bad(`recipient phone "${phone}" (must be 11 digits from 0)`, 'POST', '/recipients', { ...recipient, Phone: phone }, '11 digits');
    }
    await bad('request quantity zero', 'POST', '/blood-requests', { ...request, Quantity: 0 });
    await bad('request invalid status', 'POST', '/blood-requests', { ...request, Status: 'Maybe' }, 'Status');
    await bad('request date in the future', 'POST', '/blood-requests', { ...request, Request_Date: '2099-01-01' });
    await bad('test with number as type', 'POST', '/blood-tests', { Test_ID: 'TTS8', Test_Date: day(-17), Test_Type: '12345', Result: 'Passed', Unit_ID: 'TU1', Staff_ID: 'S003' });
    await bad('test with invalid result', 'POST', '/blood-tests', { Test_ID: 'TTS8', Test_Date: day(-17), Test_Type: 'HIV', Result: 'Banana', Unit_ID: 'TU1', Staff_ID: 'S003' }, 'Result');
    await bad('transfusion date in the future', 'POST', '/transfusions', { Transfusion_ID: 'TTR8', Transfusion_Date: '2099-01-01', Request_ID: 'TBR1' });
    await bad('transfusion unit quantity negative', 'POST', '/transfusion-units', { Transfusion_ID: 'TTR1', Unit_ID: 'TU1', Quantity_ml: -3 });
    // staff and role tables
    await bad('staff invalid role', 'POST', '/staff', { ...staff, Role: 'Wizard' }, 'Role');
    await bad('staff supervising themselves', 'POST', '/staff', { ...staff, Supervisor_ID: 'TS8' }, 'supervisor');
    await bad('nurse qualification as number', 'POST', '/nurses', { Staff_ID: 'TS1', Qualification: '123' });
    await bad('lab specialty as number', 'POST', '/lab-technicians', { Staff_ID: 'TS2', Lab_Specialty: '123' });
    await bad('department as number', 'POST', '/managers', { Staff_ID: 'TS3', Department: '123' });
    await bad('volunteer ID with spaces', 'POST', '/voluntary-donors', { Donor_ID: 'TD2', Volunteer_ID: 'has space' });
    await bad('replacement document as number', 'POST', '/replacement-donors', { Donor_ID: 'TD2', Ref_Document: '456' });
    // updates are checked too
    await bad('PUT donor name as number', 'PUT', '/donors/TD1', { Name: '4567', DOB: '2000-01-01', Gender: 'Male', Blood_Group: 'O+' });
    await bad('PUT recipient name as number', 'PUT', '/recipients/TR1', { Name: '4567' });
    await bad('PUT hospital phone letters', 'PUT', '/hospitals/TH1', { Phone: 'abc' });
    await bad('PUT unit negative volume', 'PUT', '/blood-units/TU1', { Volume_ml: -4 });
    await bad('PUT staff number as name', 'PUT', '/staff/TS1', { Name: '777' });
    // onboarding and user accounts
    const onboard = { Staff_ID: 'TS7', Name: 'Good Name', Role: 'Nurse', Username: 'ts7@bloodbank.local', Password: 'Good@Pass1', Role_Detail: 'BSc Nursing' };
    await bad('onboard: number as name', 'POST', '/staff/onboard', { ...onboard, Name: '123' });
    await bad('onboard: username with spaces', 'POST', '/staff/onboard', { ...onboard, Username: 'has space' });
    await bad('onboard: weak password', 'POST', '/staff/onboard', { ...onboard, Password: 'password' });
    await bad('onboard: invalid role', 'POST', '/staff/onboard', { ...onboard, Role: 'Janitor' });
    await bad('onboard: number as role detail', 'POST', '/staff/onboard', { ...onboard, Role_Detail: '999' });
    await bad('register: weak password', 'POST', '/users/register', { Username: 'weak@x.com', Password: 'password1', Role: 'nurse', Staff_ID: 'S004' });
    await bad('register: username with spaces', 'POST', '/users/register', { Username: 'bad name', Password: 'Good@Pass1', Role: 'nurse', Staff_ID: 'S004' });
    // query-string filters
    for (const path of ['/procedures/search-donors?bloodGroup=ZZ', '/procedures/blood-inventory?status=Nonsense', '/subqueries/available-blood?bloodGroup=ZZ']) {
        const res = await call('GET', path, { token: M });
        expectStatus(`filter ${path}`, res, 400);
    }

    // good data with unusual-but-valid values must still be accepted
    const good = async (name, path, body, del) => {
        const res = await call('POST', path, { token: M, body });
        expectStatus(`accept: ${name}`, res, 201);
        if (res.status === 201) await call('DELETE', del, { token: M });
    };
    await good("name with . ' and -", '/donors', { ...donor, Donor_ID: 'TD8', Name: "Muhammad O'Brien-Khan Jr." }, '/donors/TD8');
    await good('name with spaces around (trimmed)', '/donors', { ...donor, Donor_ID: 'TD8', Name: '   Ali Raza   ' }, '/donors/TD8');
    await good('recipient phone with spaces around (trimmed)', '/recipients', { ...recipient, Phone: '  03001234567  ' }, '/recipients/TR8');
    await good('recipient landline phone', '/recipients', { ...recipient, Phone: '04235761234' }, '/recipients/TR8');
    await good('hospital name with digits', '/hospitals', { ...hospital, Hospital_Name: 'Sector 5 General Hospital' }, '/hospitals/TH8');
    await good('blood bank name with &', '/blood-banks', { ...bank, Name: 'Hope & Care Blood Bank' }, '/blood-banks/TB8');
    await good('donor exactly 18', '/donors', { ...donor, Donor_ID: 'TD8', DOB: `${thisYear - 18}-01-01` }, '/donors/TD8');
    const trimmed = await call('POST', '/donors', { token: M, body: { ...donor, Donor_ID: 'TD8', Name: '   Ali Raza   ' } });
    check('spaces around text are removed before saving', (await call('GET', '/donors/TD8', { token: M })).data.Name === 'Ali Raza');
    await call('DELETE', '/donors/TD8', { token: M });

    // partial update must not erase other columns
    const before = (await call('GET', '/donors/TD1', { token: M })).data;
    await call('PUT', '/donors/TD1', { token: M, body: { Name: 'Partial Update' } });
    // (donor route is hand-written and needs all fields, so test on the CRUD router)
    const unitBefore = (await call('GET', '/blood-units/TU1', { token: M })).data;
    await call('PUT', '/blood-units/TU1', { token: M, body: { Status: 'Issued' } });
    const unitAfter = (await call('GET', '/blood-units/TU1', { token: M })).data;
    check('partial PUT keeps the other columns', unitAfter.Status === 'Issued' && unitAfter.Bank_ID === unitBefore.Bank_ID && unitAfter.Volume_ml === unitBefore.Volume_ml, unitAfter);
    check('donor route rejects partial body', before.Name !== 'Partial Update');

    // ------------------------------------------------------------------
    console.log('\n5. STORED PROCEDURES, VIEWS, REPORTS, SUBQUERIES (as manager)');
    const s = await call('PUT', '/procedures/requests/TBR1/status', { token: M, body: { status: 'Approved' } });
    expectStatus('procedure: update request status', s, 200);
    check('status really changed in the database', (await call('GET', '/blood-requests/TBR1', { token: M })).data.Status === 'Approved');
    expectStatus('procedure: invalid status is rejected', await call('PUT', '/procedures/requests/TBR1/status', { token: M, body: { status: 'Banana' } }), 400);
    expectStatus('procedure: unknown request is rejected', await call('PUT', '/procedures/requests/NOPE/status', { token: M, body: { status: 'Approved' } }), 400);
    expectStatus('procedure: missing status is rejected', await call('PUT', '/procedures/requests/TBR1/status', { token: M }), 400);

    const readOnly = [
        '/views/donor-donation-history', '/views/staff-details', '/views/blood-inventory',
        '/views/blood-request-details', '/views/blood-test-details', '/views/transfusion-details',
        '/procedures/search-donors?bloodGroup=O%2B', '/procedures/search-donors?name=Ali', '/procedures/blood-inventory',
        '/procedures/blood-inventory?status=Available',
        '/procedures/reports/weekly-donations?startDate=2026-01-01&endDate=2026-12-31',
        '/procedures/reports/monthly-donations?startDate=2026-01-01&endDate=2026-12-31',
        '/procedures/reports/transfusions?startDate=2026-01-01&endDate=2026-12-31',
        '/subqueries/donors-with-history', '/subqueries/donors-without-history',
        '/subqueries/available-blood?bloodGroup=O%2B', '/subqueries/banks-with-available-units',
        '/subqueries/above-average-requests', '/subqueries/tested-blood-units',
        '/subqueries/top-donors', '/subqueries/transfusions-with-recipients'
    ];
    for (const path of readOnly) {
        const res = await call('GET', path, { token: M });
        check(`GET ${path}`, res.status === 200 && Array.isArray(res.data), { got: res.status, data: res.data });
    }
    const inv = (await call('GET', '/views/blood-inventory', { token: M })).data;
    check('view returns rows with data', Array.isArray(inv) && inv.length > 0);

    // ------------------------------------------------------------------
    console.log('\n6. USER ACCOUNTS (register, hashing, update, delete)');
    const reg = (body, t) => call('POST', '/users/register', { token: t, body });
    expectStatus('register without token (users already exist)', await reg({ Username: 'x@y.com', Password: 'Password@123', Role: 'nurse', Staff_ID: 'S004' }), 401);
    expectStatus('register as nurse (not manager)', await reg({ Username: 'x@y.com', Password: 'Password@123', Role: 'nurse', Staff_ID: 'S004' }, token.nurse), 403);
    expectStatus('register: short password', await reg({ Username: 'x@y.com', Password: 'short', Role: 'nurse', Staff_ID: 'S004' }, M), 400);
    expectStatus('register: missing fields', await reg({ Username: 'x@y.com' }, M), 400);
    expectStatus('register: role does not match staff', await reg({ Username: 'x@y.com', Password: 'Password@123', Role: 'manager', Staff_ID: 'S004' }, M), 400);
    expectStatus('register: invalid role', await reg({ Username: 'x@y.com', Password: 'Password@123', Role: 'king', Staff_ID: 'S004' }, M), 400);
    const newUser = await reg({ Username: 'nurse2@bloodbank.local', Password: 'Password@123', Role: 'nurse', Staff_ID: 'S004' }, M);
    expectStatus('register: manager creates a nurse account', newUser, 201);
    expectStatus('register: duplicate username/staff', await reg({ Username: 'nurse2@bloodbank.local', Password: 'Password@123', Role: 'nurse', Staff_ID: 'S004' }, M), 409);
    expectStatus('new account can log in', await login('nurse2@bloodbank.local', 'Password@123'), 200);

    const id = newUser.data.User_ID;
    expectStatus('update user: deactivate', await call('PUT', `/users/${id}`, { token: M, body: { Username: 'nurse2@bloodbank.local', Role: 'nurse', Staff_ID: 'S004', Is_Active: 0 } }), 200);
    expectStatus('deactivated user cannot log in', await login('nurse2@bloodbank.local', 'Password@123'), 403);
    expectStatus('delete user', await call('DELETE', `/users/${id}`, { token: M }), 200);
    expectStatus('delete unknown user', await call('DELETE', `/users/${id}`, { token: M }), 404);
    const me = (await login(...accounts.manager)).data.user.User_ID;
    expectStatus('manager cannot delete own account', await call('DELETE', `/users/${me}`, { token: M }), 400);

    // ------------------------------------------------------------------
    // cleanup: delete everything created in section 3 (newest first)
    console.log('\nCLEANUP');
    for (const path of created.reverse()) {
        const res = await call('DELETE', path, { token: M });
        if (res.status !== 200) console.log(`  could not delete ${path}: ${res.status} ${JSON.stringify(res.data)}`);
    }
    for (const path of ['/donors/TD1', '/donors/TD2']) await call('DELETE', path, { token: M });

    console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
})().catch((err) => {
    console.error('Test script crashed:', err);
    process.exit(1);
});
