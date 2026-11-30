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

module.exports = { creer, ajouterMedias, retirerMedia, feed, mine, detail }