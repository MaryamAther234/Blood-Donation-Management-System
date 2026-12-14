
// nurseRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Nurse',
    ['Staff_ID'],
    ['Staff_ID', 'Qualification']
);
