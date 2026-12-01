const signalementService=require('../../services/signalementService');

const signalerAnnonce=async (req, res) => {
    const signalement=await signalementService.signalerAnnonce(req.params.id,req.body.motif,req.user.id)
    res.status(201).json({message:'Signalement envoyé à la modération',signalement})
}

const signalerCommentaire=async (req,res)=>{
    const signalement=await signalementService.signalerCommentaire(req.params.id,req.params.commentId,req.body.motif,req.user.id)
    res.status(201).json({message:'Signalement envoyé à la modération',signalement})
}

module.exports = {
    signalerAnnonce,
    signalerCommentaire
};
