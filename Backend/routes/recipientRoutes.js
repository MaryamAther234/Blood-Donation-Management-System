
// recipientRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Recipient',
    ['Recipient_ID'],
    ['Recipient_ID', 'Name', 'Phone', 'Blood_Group']
);
