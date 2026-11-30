const commentaitreService=require('../../services/commentaireService')
const lister =async(req,res)=>{
    const commentaires=await commentaitreService.lister(req.params.id)
    res.json(commentaires)
}

const creer=async(req,res)=>{
    const commentaire=await commentaitreService.creer(
        req.params.id,
        req.body.contenu,
        req.user._id
    )
    res.status(201).json(commentaire)
}

module.exports={
    lister,
    creer
}
