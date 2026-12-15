const createCrudRouter = require('../utils/crudRouter');

const router = createCrudRouter(
    'Reception',
    ['Staff_ID'],
    ['Staff_ID']
);

module.exports = router;