const commentaire=require('../models/Commentaire')
const creer=(donnees)=>{
    return commentaire.create(donnees)
}

const trouverParAnnonce=(annonceId)=>{
    return commentaire.find({
        annonce:annonceId,
        masque:false
    })
    .populate('auteur', 'nom prenom')
    .sort({date:1})
}

const trouverParId=(id)=>{
    return commentaire.findById(id)
}
const masquer=(id)=>{
    return commentaire.findByIdAndUpdate(
        id,{
            masque:true,
            contenu:'Commentaire supprimé'
        },
        {new:true}
    )
}

module.exports={
    creer,
    trouverParAnnonce,
    trouverParId,
    masquer
}