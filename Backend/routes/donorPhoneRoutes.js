
// donorPhoneRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Donor_Phone',
    ['Donor_ID', 'Phone_No'],
    ['Donor_ID', 'Phone_No']
);
