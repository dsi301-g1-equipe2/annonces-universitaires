const Annonce = require('../models/Annonce')
const Categorie = require('../models/Categorie')

const creer = (donnees) => Annonce.create(donnees)
const trouverParId = (id) => Annonce.findById(id)
const sauvegarder = (annonce) => annonce.save()
const categorieExiste = (id) => Categorie.exists({ _id: id })
const lister = (filtre, skip, limit) =>
  Annonce.find(filtre)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('titre description categorie auteur medias createdAt')
    .populate('categorie', 'nom')
    .populate('auteur', 'nom prenom');

const compter = (filtre) => Annonce.countDocuments(filtre);
const listerParAuteur = (auteurId) =>
  Annonce.find({ auteur: auteurId })
    .sort({ createdAt: -1 })
    .populate('categorie', 'nom');
const trouverPublieeParId = (id) =>
  Annonce.findOne({ _id: id, statut: 'PUBLIEE' })
    .select('titre description categorie auteur statut medias createdAt')
    .populate('categorie', 'nom')
    .populate('auteur', 'nom prenom');
module.exports = { creer, trouverParId, sauvegarder, categorieExiste, lister, compter, listerParAuteur, trouverPublieeParId }