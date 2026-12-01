const commentaireService=require('../../services/commentaireService')
const lister =async(req,res)=>{
    const commentaires=await commentaireService.lister(req.params.id)
    res.json(commentaires)
}

const creer=async(req,res)=>{
    const commentaire=await commentaireService.creer(
        req.params.id,
        req.body.contenu,
        req.user._id
    )
    res.status(201).json(commentaire)
}

const repondre=async(req,res)=>{
    const reponse=await commentaireService.repondre(
        req.params.id,
        req.params.commentId,
        req.body.contenu,
        req.user._id
    )
    res.status(201).json(reponse)
}

const supprimer=async(req,res)=>{
    await commentaireService.supprimer(
        req.params.id,
        req.params.commentId,
        req.user._id
    )
    res.json({
        message:'Commentaire supprimé avec succès'
    })
}

module.exports={
    lister,
    creer,
    supprimer,
    repondre
}
