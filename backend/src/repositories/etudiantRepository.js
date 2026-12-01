const Etudiant = require('../models/Etudiant');

const trouverParEmail = (email) =>
  Etudiant.findOne({ emailInstitutionnel: String(email).toLowerCase().trim() });

const trouverParId = (id) => Etudiant.findById(id);

const creer = (donnees) => Etudiant.create(donnees);

const sauvegarder = (etudiant) => etudiant.save();

const listerEnAttente = () =>
  Etudiant.find({ statut: 'EN_ATTENTE' }).sort({ dateInscription: 1 });

const trouverCarte = (id) =>
  Etudiant.findById(id).select('+carteEtudiant.data carteEtudiant.contentType');

const enregistrerDecision = (etudiant, statut, motifRefus, agentId) => {
  etudiant.statut = statut;
  etudiant.motifRefus = motifRefus;
  etudiant.traitePar = agentId;
  etudiant.dateDecision = new Date();
  return etudiant.save();
};

module.exports = {
  trouverParEmail, trouverParId, creer, sauvegarder,
  listerEnAttente, trouverCarte, enregistrerDecision,
};