
// hospitalRoutes.js
const createCrudRouter = require('../utils/crudRouter');

const router = createCrudRouter(
    'Hospital',
    ['Hospital_ID'],
    ['Hospital_ID', 'Hospital_Name', 'Address', 'Phone']
);

module.exports = router;