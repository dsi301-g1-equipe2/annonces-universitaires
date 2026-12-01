const mongoose=require('mongoose')
const commentaireRepository=require('../repositories/commentaireRepository')
const annonceRepository=require('../repositories/announcementRepository')
const erreur=require('../util/erreur')

async function lister(annonceId){
    if(!mongoose.isValidObjectId(annonceId)){
        throw erreur('Identifiant invalide',400)
    }
    const annonce=await annonceRepository.trouverPublieeParId(annonceId)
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
    const annonce=await annonceRepository.trouverPublieeParId(annonceId)
    if(!annonce){
        throw erreur('Annonce introuvable ou non publiée',404)
    }
    return commentaireRepository.creer({
        contenu:texte,
        auteur:auteurId,
        annonce:annonceId
    })
}

async function supprimer(annonceId,commentaireId,auteurId){
    if(!mongoose.isValidObjectId(annonceId) || !mongoose.isValidObjectId(commentaireId)){
        throw erreur('Identifiant invalide',400)
    } 
    const commentaire=await commentaireRepository.trouverParId(commentaireId)
    if(!commentaire || String(commentaire.annonce) !== String(annonceId)){
        throw erreur ('Commentaire introuvable',404)
    }

    if(String(commentaire.auteur) !== String(auteurId)){
        throw erreur('Vous ne pouvez supprimer que vos propres commentaires',403)
    }
    if(commentaire.masque){
        throw erreur('Ce commentaire est déjà supprimé',404)
    }
    return commentaireRepository.masquer(commentaire)
}

// US34 : l'agent supprime n'importe quel commentaire (on garde qui et quand)
async function supprimerParAgent(commentaireId,agentId){
    if(!mongoose.isValidObjectId(commentaireId)){
        throw erreur('Identifiant invalide',400)
    }
    const commentaire=await commentaireRepository.trouverParId(commentaireId)
    if(!commentaire){
        throw erreur('Commentaire introuvable',404)
    }
    if(commentaire.masque){
        throw erreur('Ce commentaire est déjà supprimé',409)
    }
    const resultat=await commentaireRepository.supprimerParAgent(commentaireId,agentId)
    // si un autre agent l'a supprime entre temps
    if(!resultat){
        throw erreur('Ce commentaire est déjà supprimé',409)
    }
    return resultat
}

async function listerPourAgent(annonceId){
    return commentaireRepository.trouverTousParAnnonce(annonceId)
}

module.exports={
    lister,
    creer,
    supprimer,
    supprimerParAgent,
    listerPourAgent
}