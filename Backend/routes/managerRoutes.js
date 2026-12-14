
// managerRoutes.js
const createCrudRouter = require('../utils/crudRouter');

const router = createCrudRouter(
    'Manager',
    ['Staff_ID'],
    ['Staff_ID', 'Department']
);

module.exports = router;