const router = require('express').Router();
const c = require('../../controllers/web/agentController');
const commentaires = require('../../controllers/web/commentaireController'); // US34

router.get('/', c.accueil);
router.get('/annonces/en-attente',c.listerAnnonces)
router.get('/annonces/publiees',c.listerPubliees) // US34 (avant /annonces/:id)
router.get('/annonces/:id',c.afficherAnnonce)
router.post('/annonces/:id/valider',c.validerAnnonce)
router.post('/annonces/:id/refuser',c.refuserAnnonce)
router.post('/commentaires/:id/supprimer',commentaires.supprimer) // US34
module.exports = router;