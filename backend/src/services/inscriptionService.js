const mongoose = require('mongoose');
const etudiantRepository = require('../repositories/etudiantRepository');
const erreur = require('../util/erreur');

const MOTIF_MIN = 5;
const MOTIF_MAX = 300;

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

// Cherche un étudiant dont l'inscription est encore à traiter
async function trouverEnAttente(id) {
  if (!mongoose.isValidObjectId(id)) throw erreur('Étudiant introuvable', 404);
  const etudiant = await etudiantRepository.trouverParId(id);
  if (!etudiant) throw erreur('Étudiant introuvable', 404);
  if (etudiant.statut !== 'EN_ATTENTE') {
    throw erreur('Cette inscription a deja été traitée', 409);
  }
  return etudiant;
}

// Valider une inscription
async function valider(id, agentId) {
  const etudiant = await trouverEnAttente(id);
  await etudiantRepository.enregistrerDecision(etudiant, 'ACTIF', undefined, agentId);
}

// Refuser une inscription (motif obligatoire)
async function refuser(id, motif, agentId) {
  const texte = String(motif ?? '').trim();
  if (texte.length < MOTIF_MIN) {
    throw erreur(`Le motif du refus est obligatoire (${MOTIF_MIN} caractères minimum)`, 400);
  }
  if (texte.length > MOTIF_MAX) {
    throw erreur(`Le motif du refus est trop long (${MOTIF_MAX} caractères maximum)`, 400);
  }
  const etudiant = await trouverEnAttente(id);
  await etudiantRepository.enregistrerDecision(etudiant, 'REFUSE', texte, agentId);
}

module.exports = { lister, carte, valider, refuser };