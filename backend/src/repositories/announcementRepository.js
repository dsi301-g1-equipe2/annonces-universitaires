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

// --- Feed / mes annonces / détail (main) ---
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

// --- Modération US27 ---
const trouverAnnoncesEnAttente = () =>
  Annonce.find({ statut: 'EN_ATTENTE' })
    .populate('auteur', 'nom prenom emailInstitutionnel')
    .populate('categorie', 'nom')
    .sort({ createdAt: 1 });
const trouverAnnoncesEnAttenteParId = (id) =>
  Annonce.findOne({ _id: id, statut: 'EN_ATTENTE' })
    .populate('auteur', 'nom prenom emailInstitutionnel')
    .populate('categorie', 'nom');

const traiterEnAttente=(id,donnees)=>{
  return Annonce.findOneAndUpdate(
    {_id:id,
      statut:'EN_ATTENTE'
    },
    {$set:donnees},
    {new:true,
      runValidators:true
    }
  )
}

const trouverPourAgent = (id) =>
  Annonce.findById(id)
    .populate('auteur', 'nom prenom emailInstitutionnel')
    .populate('categorie', 'nom')

module.exports = {
  creer, trouverParId, sauvegarder, categorieExiste,
  lister, compter, listerParAuteur, trouverPublieeParId,
  trouverAnnoncesEnAttente, trouverAnnoncesEnAttenteParId,
  traiterEnAttente,trouverPourAgent
}