const commentaire=require('../models/Commentaire')
const creer=(donnees)=>{
    return commentaire.create(donnees)
}

const trouverParAnnonce=(annonceId)=>{
    return commentaire.find({
        annonce:annonceId,
        masque:false,
        parent:null
    })
    .populate('auteur', 'nom prenom')
    .sort({date:1})
}

const trouverParId=(id)=>{
    return commentaire.findById(id)
}
const masquer=(id)=>{
    commentaire.masque=true
    commentaire.contenu='Commentaire supprimé'
    return commentaire.save()
}

module.exports={
    creer,
    trouverParAnnonce,
    trouverParId,
    masquer
}