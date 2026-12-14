
// transfusionRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Transfusion',
    ['Transfusion_ID'],
    ['Transfusion_ID', 'Transfusion_Date', 'Request_ID']
);
