const announcementService = require('../../services/announcementService')


const creer = async (req, res) => {
  const annonce = await announcementService.creer(req.body, req.user.id)
  res.status(201).json(annonce)
}

const ajouterMedias = async (req, res) => {
  const medias = await announcementService.ajouterMedias(req.params.id, req.files, req.user.id)
  res.status(201).json(medias)
}

const retirerMedia = async (req, res) => {
  const medias = await announcementService.retirerMedia(req.params.id, req.params.mediaId, req.user.id)
  res.json(medias)
}

const detail = async (req,res)=>{
  const annonce=await announcementService.trouverAnnoncePubliee(req.params.id)
  res.json(annonce)
}

module.exports = { creer, ajouterMedias, retirerMedia,detail }