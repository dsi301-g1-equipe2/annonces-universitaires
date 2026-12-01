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

const trouverTousParAnnonce=(annonceId)=>{
    return commentaire.find({annonce:annonceId})
    .populate('auteur', 'nom prenom')
    .populate('supprimePar', 'nom prenom')
    .sort({date:1})
}

const supprimerParAgent=(id,agentId)=>{
    return commentaire.findOneAndUpdate(
        {_id:id, masque:false},
        {$set:{masque:true, supprimePar:agentId, dateSuppression:new Date()}},
        {new:true}
    )
}

module.exports={
    creer,
    trouverParAnnonce,
    trouverParId,
    masquer,
    trouverTousParAnnonce,
    supprimerParAgent
}