const signalement=require('../models/Signalement')
const annonce=require('../models/Annonce')
const commentaire=require('../models/Commentaire')

const trouverAnnoncePubliee=(annonceId)=>{
    return annonce.findOne({
        _id:annonceId,
        statut:'PUBLIEE'
    })
}

const trouverCommentairePublie=(commentaireId,annonceId)=>{
    return commentaire.findOne({
        _id:commentaireId,
        annonce:annonceId,
        masque:false
    })
}

const creer=(donnees)=>{
    return signalement.create(donnees)
}

module.exports={
    trouverAnnoncePubliee,
    trouverCommentairePublie,
    creer
}