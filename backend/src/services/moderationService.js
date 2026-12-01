const mongoose=require('mongoose')
const repository=require('../repositories/announcementRepository')
const erreur=require('../util/erreur')

async function listerEnAttente(){
    return repository.trouverAnnoncesEnAttente()
}
async function trouverEnAttente(id){
    if(!mongoose.isValidObjectId(id)){
        throw erreur ('Identifiant invalide', 400)
    }
    const annonce=await repository.trouverAnnoncesEnAttenteParId(id)
    if(!annonce){
        throw erreur('Annonce introuvable ou déjà traitée', 404)
    }
    return annonce
}

async function valider(id,agentId){
    if(!mongoose.isValidObjectId(id)){
        throw erreur('Identifiant invalide',400)
    }
    const annonce=await repository.trouverAnnoncesEnAttenteParId(id)
    if(!annonce){
        throw erreur('Annonce introuvable ou déjà traitée',404)
    }
    const resultat=await repository.traiterEnAttente(id,{
        statut:'PUBLIEE',
        datePublication:new Date(),
        dateTraitement:new Date(),
        traitePar:agentId,
        motifRefus:undefined
    })
    if(!resultat){
        throw erreur('Cette annonce a déjà été traitée',409)
    }
    return resultat
}

async function refuser(id,motif,agentId){
    if(!mongoose.isValidObjectId(id)){
        throw erreur('Identifiant invalide',400)
    }
    const raison=String(motif || '').trim()
    if(!raison){
        throw erreur('Le motif de refus est obligatoire',400)
    }
    if(raison.length>500){
        throw erreur('Le motif ne doit pas dépasse 500 caractères',400)
    }
    const annonce=await repository.trouverAnnoncesEnAttenteParId(id)
    if(!annonce){
        throw erreur('Annonce introuvable ou déjà traitée',400)
    }
    const resultat=await repository.traiterEnAttente(id,{
        statut:'REFUSEE',
        motifRefus:raison,
        dateTraitement:new Date(),
        traitePar:agentId
    })
    if(!resultat) {
        throw erreur('Cette annonce a déjà été traitée',409)
    }
    return resultat
}

// US34 : annonces deja publiees 
async function listerPubliees(){
    return repository.lister({statut:{$in:['PUBLIEE','RETROUVE','TERMINE']}},0,100)
}

// US34 : detail d'une annonce quel que soit son statut
async function trouverPourAgent(id){
    if(!mongoose.isValidObjectId(id)){
        throw erreur('Identifiant invalide',400)
    }
    const annonce=await repository.trouverPourAgent(id)
    if(!annonce){
        throw erreur('Annonce introuvable',404)
    }
    return annonce
}

module.exports={listerEnAttente, trouverEnAttente,valider,refuser,listerPubliees,trouverPourAgent}