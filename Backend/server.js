
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const donorRoutes = require('./routes/donorRoutes');
const donationRoutes = require('./routes/donationRoutes');
const bloodBankRoutes = require('./routes/bloodBankRoutes');

const staffRoutes = require('./routes/staffRoutes');
const recipientRoutes = require('./routes/recipientRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const bloodUnitRoutes = require('./routes/bloodUnitRoutes');
const bloodRequestRoutes = require('./routes/bloodRequestRoutes');
const bloodTestRoutes = require('./routes/bloodTestRoutes');
const transfusionRoutes = require('./routes/transfusionRoutes');
const transfusionUnitRoutes = require('./routes/transfusionUnitRoutes');
const allocatesRoutes = require('./routes/allocatesRoutes');
const donorPhoneRoutes = require('./routes/donorPhoneRoutes');
const staffPhoneRoutes = require('./routes/staffPhoneRoutes');
const voluntaryDonorRoutes = require('./routes/voluntaryDonorRoutes');
const replacementDonorRoutes = require('./routes/replacementDonorRoutes');
const nurseRoutes = require('./routes/nurseRoutes');
const labTechnicianRoutes = require('./routes/labTechnicianRoutes');
const managerRoutes = require('./routes/managerRoutes');
const procedureRoutes = require('./routes/procedureRoutes');
const viewRoutes = require('./routes/viewRoutes');
const subqueryRoutes = require('./routes/subqueryRoutes');
const receptionRoutes = require('./routes/receptionRoutes');
const userRoutes = require('./routes/userRoutes');
const resetRoutes = require('./routes/resetRoutes');
const { authorizeAccess, ROLES } = require('./middleware/authMiddleware');

// JWT tokens cannot be signed or checked without a secret key
if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing. Add it to Backend/.env and restart.');
    process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

// Remove spaces at the start and end of every text value in the request body,
// so " Ali " is saved as "Ali". Passwords are never touched.
app.use((req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        for (const key of Object.keys(req.body)) {
            if (typeof req.body[key] === 'string' && !/password/i.test(key)) {
                req.body[key] = req.body[key].trim();
            }
        }
    }
    next();
});

// =========================================================
// ACCESS CONTROL (who may call which API)
//   read  = GET requests
//   write = POST / PUT / DELETE requests
// Manager can do everything. Public routes: / , /api/test and
// /api/users/login (the Users routes protect themselves).
// =========================================================
const { MANAGER, NURSE, LAB, RECEPTION } = ROLES;
const ALL = [MANAGER, NURSE, LAB, RECEPTION];
const MANAGER_ONLY = [MANAGER];

const access = {
    donors:            authorizeAccess(ALL, [MANAGER, NURSE, RECEPTION]),
    donations:         authorizeAccess(ALL, [MANAGER, NURSE]),
    bloodBanks:        authorizeAccess(ALL, MANAGER_ONLY),
    staff:             authorizeAccess(MANAGER_ONLY, MANAGER_ONLY),
    recipients:        authorizeAccess(ALL, [MANAGER, RECEPTION]),
    hospitals:         authorizeAccess(ALL, [MANAGER, RECEPTION]),
    bloodUnits:        authorizeAccess(ALL, [MANAGER, LAB]),
    bloodRequests:     authorizeAccess(ALL, [MANAGER, NURSE, RECEPTION]),
    bloodTests:        authorizeAccess(ALL, [MANAGER, LAB]),
    transfusions:      authorizeAccess(ALL, [MANAGER, NURSE]),
    allocates:         authorizeAccess(ALL, [MANAGER, NURSE]),
    donorDetails:      authorizeAccess(ALL, [MANAGER, NURSE, RECEPTION]),
    staffDetails:      authorizeAccess(MANAGER_ONLY, MANAGER_ONLY)
};


console.log('Checking routes...');

console.log('Donor:', typeof donorRoutes);
console.log('Donation:', typeof donationRoutes);
console.log('Blood Bank:', typeof bloodBankRoutes);
console.log('Staff:', typeof staffRoutes);
console.log('Recipient:', typeof recipientRoutes);
console.log('Hospital:', typeof hospitalRoutes);
console.log('Blood Unit:', typeof bloodUnitRoutes);
console.log('Blood Request:', typeof bloodRequestRoutes);
console.log('Blood Test:', typeof bloodTestRoutes);
console.log('Transfusion:', typeof transfusionRoutes);
console.log('Transfusion Unit:', typeof transfusionUnitRoutes);
console.log('Allocates:', typeof allocatesRoutes);
console.log('Donor Phone:', typeof donorPhoneRoutes);
console.log('Staff Phone:', typeof staffPhoneRoutes);
console.log('Voluntary Donor:', typeof voluntaryDonorRoutes);
console.log('Replacement Donor:', typeof replacementDonorRoutes);
console.log('Nurse:', typeof nurseRoutes);
console.log('Lab Technician:', typeof labTechnicianRoutes);
console.log('Manager:', typeof managerRoutes);
console.log('Users:', typeof userRoutes);

app.use('/api/donors', access.donors, donorRoutes);
app.use('/api/donations', access.donations, donationRoutes);
app.use('/api/blood-banks', access.bloodBanks, bloodBankRoutes);
console.log('Blood Bank API Mounted');
app.get('/api/test', (req, res) => {
    res.send('API routing is working!');
});
app.use('/api/staff', access.staff, staffRoutes);
app.use('/api/recipients', access.recipients, recipientRoutes);
app.use('/api/hospitals', access.hospitals, hospitalRoutes);
app.use('/api/blood-units', access.bloodUnits, bloodUnitRoutes);
app.use('/api/blood-requests', access.bloodRequests, bloodRequestRoutes);
app.use('/api/blood-tests', access.bloodTests, bloodTestRoutes);
app.use('/api/transfusions', access.transfusions, transfusionRoutes);
app.use('/api/transfusion-units', access.transfusions, transfusionUnitRoutes);
app.use('/api/allocates', access.allocates, allocatesRoutes);
app.use('/api/donor-phones', access.donorDetails, donorPhoneRoutes);
app.use('/api/staff-phones', access.staff, staffPhoneRoutes);
app.use('/api/voluntary-donors', access.donorDetails, voluntaryDonorRoutes);
app.use('/api/replacement-donors', access.donorDetails, replacementDonorRoutes);
app.use('/api/nurses', access.staff, nurseRoutes);
app.use('/api/lab-technicians', access.staff, labTechnicianRoutes);
app.use('/api/managers', access.staff, managerRoutes);
// Reports: manager only. Changing a request status: same people who edit requests.
app.use('/api/procedures/reports', access.staff);
app.use('/api/procedures/requests', access.bloodRequests);
app.use('/api/procedures', authorizeAccess(ALL, ALL), procedureRoutes);
// Staff details view is manager only; the other views are open to all staff.
app.use('/api/views/staff-details', access.staffDetails);
app.use('/api/views', authorizeAccess(ALL, ALL), viewRoutes);
app.use('/api/subqueries', authorizeAccess(ALL, ALL), subqueryRoutes);
app.use('/api/reception', access.staff, receptionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', resetRoutes);
app.get('/api/users-test', (req, res) => {
    res.send('Users route mount point is working!');
});
app.get('/api/procedures-check', (req, res) => {
    res.send('Procedures mount point is working!');
});
app.get('/', (req, res) => {
    res.send('Blood Donation Management System Backend is Running!');
});

// Unknown /api route -> clean JSON 404 instead of an HTML page
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API route not found.' });
});

// Central error handler (bad JSON body, unexpected crashes)
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Request body is not valid JSON.' });
    }

    console.error('Unexpected error:', err);
    res.status(500).json({ message: 'Internal server error.' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
