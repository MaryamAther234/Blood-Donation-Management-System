
const createCrudRouter = require('../utils/crudRouter');

const router = createCrudRouter(
    'Staff',
    ['Staff_ID'],
    ['Staff_ID', 'Name', 'Role', 'Supervisor_ID']
);

module.exports = router;
