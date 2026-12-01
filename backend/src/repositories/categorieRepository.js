const Categorie = require('../models/Categorie');

const echapper = (texte) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const lister = () => Categorie.find().sort({ nom: 1 });
const trouverParNom = (nom) =>
  Categorie.findOne({ nom: new RegExp(`^${echapper(nom)}$`, 'i') });

const creer = (donnees) => Categorie.create(donnees);

module.exports = { lister, trouverParNom, creer };