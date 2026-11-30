const router = require('express').Router();
const authApi = require('../../middlewares/authApi');
const c = require('../../controllers/api/notificationController');

router.get('/', authApi, c.lister);
router.patch('/:id/lue', authApi, c.lue);

module.exports = router;