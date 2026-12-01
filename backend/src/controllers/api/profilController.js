const profilService = require('../../services/profilService')

const voir = (req, res) => res.json({ etudiant: req.user.toPublic() })

const modifier = async (req, res) => {
  res.json({ etudiant: await profilService.modifier(req.user.id, req.body ?? {}) })
}

const changerMotDePasse = async (req, res) => {
  await profilService.changerMotDePasse(req.user.id, req.body ?? {})
  res.json({ message: 'Mot de passe modifié avec succès' })
}

const changerPhoto = async (req, res) => {
  res.json({ etudiant: await profilService.changerPhoto(req.user.id, req.file) })
}

const supprimerPhoto = async (req, res) => {
  res.json({ etudiant: await profilService.supprimerPhoto(req.user.id) })
}

module.exports = { voir, modifier, changerMotDePasse, changerPhoto, supprimerPhoto }
