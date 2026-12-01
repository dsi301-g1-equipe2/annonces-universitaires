const router = require('express').Router();
const authApi = require('../../middlewares/authApi');
const { uploadPhoto } = require('../../middlewares/upload');
const c = require('../../controllers/api/profilController');

// US09 : mon profil
router.get('/', authApi, c.voir);
router.put('/', authApi, c.modifier);
router.put('/password', authApi, c.changerMotDePasse);
router.post('/photo', authApi, uploadPhoto, c.changerPhoto);
router.delete('/photo', authApi, c.supprimerPhoto);

module.exports = router;
