const Annonce = require('../models/Annonce')
const Categorie = require('../models/Categorie')

const creer = (donnees) => Annonce.create(donnees)
const trouverParId = (id) => Annonce.findById(id)
const sauvegarder = (annonce) => annonce.save()
const categorieExiste = (id) => Categorie.exists({ _id: id })

module.exports = { creer, trouverParId, sauvegarder, categorieExiste }