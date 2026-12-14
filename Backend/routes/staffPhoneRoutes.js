
// staffPhoneRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Staff_Phone',
    ['Staff_ID', 'Phone_No'],
    ['Staff_ID', 'Phone_No']
);
