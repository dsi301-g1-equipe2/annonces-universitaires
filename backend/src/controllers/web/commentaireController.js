const commentaireService = require('../../services/commentaireService')

// US34 : l'agent supprime un commentaire puis revient sur la page de l'annonce
const supprimer = async (req, res) => {
  try {
    const commentaire = await commentaireService.supprimerParAgent(req.params.id, req.agent.id)
    res.redirect('/agent/annonces/' + commentaire.annonce)
  } catch (err) {
    res.status(err.status || 500).send(err.message)
  }
}

module.exports = { supprimer }
