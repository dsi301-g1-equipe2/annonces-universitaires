const Annonce = require('../models/Annonce')
const Categorie = require('../models/Categorie')

const creer = (donnees) => Annonce.create(donnees)
const trouverParId = (id) => Annonce.findById(id)
const sauvegarder = (annonce) => annonce.save()
const categorieExiste = (id) => Categorie.exists({ _id: id })

const trouverAnnoncesEnAttente=()=>{
    return Annonce.find({statut: 'EN_ATTENTE'})
    .populate('auteur', 'nom prenom emailInstitutionnel')
    .populate('categorie','nom')
    .sort({createdAt:1})}

const trouverAnnoncesEnAttenteParId=(id)=>{
    return Annonce.findOne({
        _id:id,
        statut:'EN_ATTENTE'
    })
    .populate('auteur','nom prenom emailInstitutionnel')
    .populate('categorie','nom')
}

const trouverAnnoncePublieeParId=(id)=>{
    return Annonce.findOne({
        _id:id,
        statut:'PUBLIEE'
    })
    .populate('auteur', 'nom prenom')
    .populate('categorie', 'nom')
}

module.exports = { 
    creer, 
    trouverParId,
    sauvegarder, 
    categorieExiste, 
    trouverAnnoncesEnAttente,
    trouverAnnoncesEnAttenteParId, 
    trouverAnnoncePublieeParId 
}