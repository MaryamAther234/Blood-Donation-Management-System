
// transfusionUnitRoutes.js
const createCrudRouter = require('../utils/crudRouter');
module.exports = createCrudRouter(
    'Transfusion_Unit',
    ['Transfusion_ID', 'Unit_ID'],
    ['Transfusion_ID', 'Unit_ID', 'Quantity_ml']
);
