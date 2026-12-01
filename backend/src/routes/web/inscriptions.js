const router = require('express').Router();
const c = require('../../controllers/web/inscriptionController');

router.get('/', c.lister);
router.get('/:id/carte', c.carte);
router.post('/:id/valider', c.valider);
router.post('/:id/refuser', c.refuser);

module.exports = router;