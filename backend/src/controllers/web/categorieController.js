const categorieService = require('../../services/categorieService');

// Page : formulaire + liste
const lister = async (req, res) => {
  const categories = await categorieService.lister();
  res.render('layout', {
    page: 'pages/categories',
    titre: 'Catégories',
    categories,
    message: req.query.ok || null,
    erreur: req.query.erreur || null,
  });
};

// Formulaire de création
const creer = async (req, res) => {
  try {
    await categorieService.creer(req.body?.nom);
    res.redirect('/admin/categories?ok=' + encodeURIComponent('Catégorie créée'));
  } catch (err) {
    if (!err.status) throw err;
    res.redirect('/admin/categories?erreur=' + encodeURIComponent(err.message));
  }
};

module.exports = { lister, creer };