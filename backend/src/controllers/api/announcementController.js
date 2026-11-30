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

const feed = async (req, res) => res.json(await announcementService.feed(req.query));
const mine = async (req, res) => res.json(await announcementService.mesAnnonces(req.user._id));
const detail = async (req, res) => res.json(await announcementService.detail(req.params.id));

const uneDeMesAnnonces = async (req, res) => {
  const annonce = await announcementService.trouverMonAnnonce(req.params.id, req.user.id)
  res.json(annonce)
}

const modifier = async (req, res) => {
  const annonce = await announcementService.modifier(req.params.id, req.body, req.user.id)
  res.json(annonce)
}

const changerStatut = async (req, res) => {
  const annonce = await announcementService.changerStatut(req.params.id, req.body?.statut, req.user.id)
  res.json(annonce)
}

module.exports = { creer, ajouterMedias, retirerMedia, feed, mine, detail,uneDeMesAnnonces, modifier, changerStatut }