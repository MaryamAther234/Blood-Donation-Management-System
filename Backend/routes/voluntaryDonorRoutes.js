
// voluntaryDonorRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Voluntary_Donor',
    ['Donor_ID'],
    ['Donor_ID', 'Volunteer_ID']
);
