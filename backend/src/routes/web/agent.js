const router = require('express').Router();
const c = require('../../controllers/web/agentController');

router.get('/', c.accueil);
router.get('/annonces/en-attente',c.listerAnnonces)
router.get('/annonces/:id',c.afficherAnnonce)
module.exports = router;