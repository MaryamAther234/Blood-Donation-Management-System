
// allocatesRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Allocates',
    ['Staff_ID', 'Request_ID', 'Unit_ID'],
    ['Staff_ID', 'Request_ID', 'Unit_ID']
);
