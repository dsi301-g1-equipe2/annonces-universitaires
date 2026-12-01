const router = require('express').Router();
const c = require('../../controllers/web/categorieController');

router.get('/', c.lister);
router.post('/', c.creer);

module.exports = router;