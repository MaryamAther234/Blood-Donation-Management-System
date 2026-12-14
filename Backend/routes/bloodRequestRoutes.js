
// bloodRequestRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Blood_Request',
    ['Request_ID'],
    ['Request_ID', 'Request_Date', 'Status', 'Quantity',
     'Blood_Group', 'Recipient_ID', 'Hospital_ID']
);
