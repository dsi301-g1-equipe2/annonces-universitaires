const router = require('express').Router();
const authWeb = require('../../middlewares/authWeb');

router.get('/', (req, res) => {
    res.redirect('/agent/login');
});

router.use(require('./auth'));
router.use('/admin/inscriptions', authWeb, require('./inscriptions'));
router.use('/admin/categories', authWeb, require('./categories'));
router.use('/agent', authWeb, require('./agent'));

module.exports = router;