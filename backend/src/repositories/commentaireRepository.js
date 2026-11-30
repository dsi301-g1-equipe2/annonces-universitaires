const commentaite=require('../models/Commentaire')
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

module.export={
    creer,
    trouverParAnnonce
}