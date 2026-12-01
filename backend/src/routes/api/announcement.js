const router = require('express').Router()
const c = require('../../controllers/api/announcementController')
const authApi = require('../../middlewares/authApi')
const { exiger } = require('../../middlewares/validation')
const { uploadMedias } = require('../../middlewares/upload')
const commentaireController = require('../../controllers/api/commentaireController')
const signalementController=require('../../controllers/api/signalementController')

router.post('/', authApi, exiger('titre', 'description', 'categorie', 'date'), c.creer)
router.post('/:id/medias', authApi, uploadMedias, c.ajouterMedias)
router.delete('/:id/medias/:mediaId', authApi, c.retirerMedia)
router.get('/', authApi, c.feed);
router.get('/mine', authApi, c.mine);
router.get('/:id', authApi, c.detail);
router.get('/:id/comments', authApi, commentaireController.lister)
router.post('/:id/comments', authApi, commentaireController.creer)
router.delete('/:id/comments/:commentId', authApi, commentaireController.supprimer)
router.post('/:id/comments/:commentId/replies', authApi, commentaireController.repondre)
router.get('/:id/modifier', authApi, c.uneDeMesAnnonces)
router.put('/:id', authApi, exiger('titre', 'description', 'categorie', 'date'), c.modifier)
router.patch('/:id/statut', authApi, c.changerStatut)
router.post('/:id/signalements',authApi,signalementController.signalerAnnonce)
router.post('/:id/comments/:commentId/signalements',authApi,signalementController.signalerCommentaire)
module.exports = router