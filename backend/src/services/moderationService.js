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

module.exports={listerEnAttente, trouverEnAttente}
