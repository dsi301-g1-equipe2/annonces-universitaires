const mongoose=require('mongoose')
const commentaireRepository=require('../repositories/commentaireRepository')
const annonceRepository=require('../repositories/announcementRepository')
const erreur=require('../util/erreur')

async function lister(annonceId){
    if(!mongoose.isValidObjectId(annonceId)){
        throw erreur('Identifiant invalide',400)
    }
    const annonce=await annonceRepository.trouverAnnoncePublieeParId(annonceId)
    if(!annonce){
        throw erreur('Annonce introuvable ou non publiée',404)
    }
    return commentaireRepository.trouverParAnnonce(annonceId)
}

async function creer(annonceId,contenu,auteurId){
    if(!mongoose.isValidObjectId(annonceId)){
        throw erreur('Identifiant invalide',400)
    }
    const texte=String(contenu || '').trim()
    if(!texte){
        throw erreur('Le commentaire ne doit pas être vide',400)
    }
    if(texte.length>1000){
        throw erreur('Le commentaire ne doit pas dépasser 1000 caractères',400)
    }
    const annonce=await annonceRepository.trouverAnnoncePublieeParId(annonceId)
    if(!annonce){
        throw erreur('Annonce introuvable ou non publiée',404)
    }
    return commentaireRepository.creer({
        contenu:texte,
        auteur:auteurId,
        annonce:annonceId
    })
}

module.exports={
    lister,
    creer
}