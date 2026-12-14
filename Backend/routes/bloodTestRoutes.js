
// bloodTestRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Blood_Test',
    ['Test_ID'],
    ['Test_ID', 'Test_Date', 'Test_Type', 'Result',
     'Unit_ID', 'Staff_ID']
);
