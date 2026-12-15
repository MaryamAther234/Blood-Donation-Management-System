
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
const app = express();

app.use(cors());
app.use(express.json());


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

app.use('/api/donors', donorRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/blood-banks', bloodBankRoutes);
console.log('Blood Bank API Mounted');
app.get('/api/test', (req, res) => {
    res.send('API routing is working!');
});
app.use('/api/staff', staffRoutes);
app.use('/api/recipients', recipientRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/blood-units', bloodUnitRoutes);
app.use('/api/blood-requests', bloodRequestRoutes);
app.use('/api/blood-tests', bloodTestRoutes);
app.use('/api/transfusions', transfusionRoutes);
app.use('/api/transfusion-units', transfusionUnitRoutes);
app.use('/api/allocates', allocatesRoutes);
app.use('/api/donor-phones', donorPhoneRoutes);
app.use('/api/staff-phones', staffPhoneRoutes);
app.use('/api/voluntary-donors', voluntaryDonorRoutes);
app.use('/api/replacement-donors', replacementDonorRoutes);
app.use('/api/nurses', nurseRoutes);
app.use('/api/lab-technicians', labTechnicianRoutes);
app.use('/api/managers', managerRoutes);
app.use('/api/procedures', procedureRoutes);
app.use('/api/views', viewRoutes);
app.use('/api/subqueries', subqueryRoutes);
app.use('/api/reception', receptionRoutes);
app.use('/api/users', userRoutes);
app.get('/api/users-test', (req, res) => {
    res.send('Users route mount point is working!');
});
app.get('/api/procedures-check', (req, res) => {
    res.send('Procedures mount point is working!');
});
app.get('/', (req, res) => {
    res.send('Blood Donation Management System Backend is Running!');
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
