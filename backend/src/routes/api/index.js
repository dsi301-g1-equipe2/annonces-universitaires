const router = require('express').Router();

router.get('/ping', (req, res) => res.json({ ok: true }));
router.use('/auth', require('./auth'));
router.use('/me', require('./me'));
router.use('/announcements', require('./announcement'))
router.use('/categories', require('./categories'));
router.use('/notifications', require('./notifications'));
module.exports = router;