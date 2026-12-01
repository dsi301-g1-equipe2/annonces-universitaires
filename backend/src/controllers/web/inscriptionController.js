const inscriptionService = require('../../services/inscriptionService');

// Affiche la page avec la liste
const lister = async (req, res) => {
  const inscriptions = await inscriptionService.lister();
  res.render('layout', {
    page: 'pages/inscriptions',
    titre: 'Inscriptions en attente',
    inscriptions,
    message: req.query.ok || null,
    erreur: req.query.erreur || null,
  });
};

// Envoie l'image de la carte
const carte = async (req, res) => {
  const c = await inscriptionService.carte(req.params.id);
  res.set('Content-Type', c.contentType);
  res.send(c.data);
};

// Bouton Valider
const valider = async (req, res) => {
  try {
    await inscriptionService.valider(req.params.id, req.agent.id);
    res.redirect('/admin/inscriptions?ok=' + encodeURIComponent('Inscription validée'));
  } catch (err) {
    if (!err.status) throw err;
    res.redirect('/admin/inscriptions?erreur=' + encodeURIComponent(err.message));
  }
};

// Bouton Refuser (avec motif)
const refuser = async (req, res) => {
  try {
    await inscriptionService.refuser(req.params.id, req.body?.motif, req.agent.id);
    res.redirect('/admin/inscriptions?ok=' + encodeURIComponent('Inscription refusée'));
  } catch (err) {
    if (!err.status) throw err;
    res.redirect('/admin/inscriptions?erreur=' + encodeURIComponent(err.message));
  }
};

module.exports = { lister, carte, valider, refuser };