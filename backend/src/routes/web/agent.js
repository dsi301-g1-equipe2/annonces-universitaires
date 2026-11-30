const router = require('express').Router();
const c = require('../../controllers/web/agentController');

router.get('/', c.accueil);
router.get('/annonces/en-attente',c.listerAnnonces)
router.get('/annonces/:id',c.afficherAnnonce)
router.post('/annonces/:id/valider',c.validerAnnonce)
router.post('/annonces/:id/refuser',c.refuserAnnonce)
module.exports = router;