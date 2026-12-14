
// replacementDonorRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Replacement_Donor',
    ['Donor_ID'],
    ['Donor_ID', 'Ref_Document']
);
