
// labTechnicianRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Lab_Technician',
    ['Staff_ID'],
    ['Staff_ID', 'Lab_Specialty']
);
