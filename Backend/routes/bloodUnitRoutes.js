
// bloodUnitRoutes.js
const createCrudRouter = require('../utils/crudRouter');

const router = createCrudRouter(
    'Blood_Unit',
    ['Unit_ID'],
    ['Unit_ID', 'Collection_Date', 'Expiry_Date', 'Volume_ml',
     'Status', 'Donation_ID', 'Bank_ID']
);

module.exports = router;