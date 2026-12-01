const moderationService=require('../../services/moderationService')
const commentaireService=require('../../services/commentaireService')
const accueil = (req, res) => {
  res.render('layout', { page: 'pages/accueil', titre: 'Accueil' });
};

const listerAnnonces=async(req,res)=>{
  try{
    const annonces=await moderationService.listerEnAttente()
    res.render('layout',{
      page:'pages/annonces-en-attente',
      titre:'Annonces en attente',
      annonces
    })
  }
  catch(err){
    res.status(err.status || 500).send(err.message)
  }
}

const afficherAnnonce=async(req,res)=>{
  try{
    const annonce=await moderationService.trouverPourAgent(req.params.id) 
    const commentaires=await commentaireService.listerPourAgent(annonce._id)
    res.render('layout',{
      page:'pages/annonce-detail',
      titre:'Détail de l’annonce',
      annonce,
      commentaires
    })
  }
  catch(err){
res.status(err.status || 500).send(err.message)
  }
}

const validerAnnonce=async(req,res)=>{
  try{
    await moderationService.valider(req.params.id,req.agent.id)
    res.redirect('/agent/annonces/en-attente')

  }
  catch(err){
    res.status(err.status || 500).send(err.message)
  }
}

const refuserAnnonce=async(req,res)=>{
  try{
    await moderationService.refuser(req.params.id, req.body.motif, req.agent.id)
    res.redirect('/agent/annonces/en-attente')
  }
  catch(err){
    res.status(err.status || 500).send(err.message)
  }
}

// US34 : liste des annonces publiees, pour aller voir leurs commentaires
const listerPubliees=async(req,res)=>{
  try{
    const annonces=await moderationService.listerPubliees()
    res.render('layout',{
      page:'pages/annonces-publiees',
      titre:'Annonces publiées',
      annonces
    })
  }
  catch(err){
    res.status(err.status || 500).send(err.message)
  }
}

module.exports = { accueil, listerAnnonces,afficherAnnonce, validerAnnonce,refuserAnnonce, listerPubliees };