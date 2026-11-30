const router = require('express').Router()
const c = require('../../controllers/api/announcementController')
const authApi = require('../../middlewares/authApi')
const { exiger } = require('../../middlewares/validation')
const { uploadMedias } = require('../../middlewares/upload')

router.post('/', authApi, exiger('titre', 'description', 'categorie', 'date'), c.creer)
router.post('/:id/medias', authApi, uploadMedias, c.ajouterMedias)
router.delete('/:id/medias/:mediaId', authApi, c.retirerMedia)
router.get('/', authApi, c.feed);
router.get('/mine', authApi, c.mine);
router.get('/:id', authApi, c.detail);
module.exports = router