const categorieRepository = require('../repositories/categorieRepository');
const erreur = require('../util/erreur');

const NOM_MIN = 2;
const NOM_MAX = 50;

// Liste [{ _id, nom }] (page agent et API étudiant)
async function lister() {
  const categories = await categorieRepository.lister();
  return categories.map((c) => ({ _id: c._id, nom: c.nom }));
}

// Créer une catégorie (nom obligatoire et unique)
async function creer(nom) {
  const texte = String(nom ?? '').trim();
  if (!texte) throw erreur('Le nom de la catégorie est obligatoire', 400);
  if (texte.length < NOM_MIN || texte.length > NOM_MAX) {
    throw erreur(`Le nom doit contenir entre ${NOM_MIN} et ${NOM_MAX} caractères`, 400);
  }

  if (await categorieRepository.trouverParNom(texte)) {
    throw erreur('Une catégorie porte déjà ce nom', 409);
  }

  try {
    return await categorieRepository.creer({ nom: texte });
  } catch (err) {
    if (err.code === 11000) throw erreur('Une catégorie porte déjà ce nom', 409);
    throw err;
  }
}

module.exports = { lister, creer };