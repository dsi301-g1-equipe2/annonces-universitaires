const mongoose = require('mongoose');
const etudiantRepository = require('../repositories/etudiantRepository');
const erreur = require('../util/erreur');

// Liste des etudiants en attente
async function lister() {
  const etudiants = await etudiantRepository.listerEnAttente();
  return etudiants.map((e) => e.toPublic());
}

// Image de la carte d'un étudiant
async function carte(id) {
  if (!mongoose.isValidObjectId(id)) throw erreur('Étudiant introuvable', 404);
  const etudiant = await etudiantRepository.trouverCarte(id);
  if (!etudiant || !etudiant.carteEtudiant || !etudiant.carteEtudiant.data) {
    throw erreur('Carte introuvable', 404);
  }
  return etudiant.carteEtudiant;
}

// Valider une inscription
async function valider(id, agentId) {
  if (!mongoose.isValidObjectId(id)) throw erreur('Étudiant introuvable', 404);
  const etudiant = await etudiantRepository.trouverParId(id);
  if (!etudiant) throw erreur('Étudiant introuvable', 404);
  if (etudiant.statut !== 'EN_ATTENTE') {
    throw erreur('Cette inscription a deja été traitée', 409);
  }
  await etudiantRepository.enregistrerDecision(etudiant, 'ACTIF', undefined, agentId);
}

module.exports = { lister, carte, valider };