const mongoose=require('mongoose')
const signalementRepo=require('../repositories/signalementRepository')
const erreur=require('../util/erreur')

function verifierIdentifiant(id) {
    if (!mongoose.isValidObjectId(id)) {
        throw erreur('Identifiant invalide', 400)
    }
}

function verifierMotif(motif) {
    const texte=typeof motif === 'string' ? motif.trim() : ''
    if (!texte){throw erreur('Le motif du signalement est obligatoire', 400)}
    if (texte.length < 5){throw erreur('Le motif doit contenir au moins 5 caractères', 400)}
    if (texte.length > 500){throw erreur('Le motif ne doit pas dépasser 500 caractères', 400)}
    return texte
}

async function enregistrer(donnees) {
    try {
        return await signalementRepo.creer(donnees);
    } catch (err) {
        if (err.code === 11000){throw erreur('Vous avez déjà signalé ce contenu', 409)}
throw err;
    }
}

async function signalerAnnonce(annonceId, motif, auteurId) {
    verifierIdentifiant(annonceId);
    const texte=verifierMotif(motif);
    const annonce=await signalementRepo.trouverAnnoncePubliee(annonceId);
    if (!annonce){throw erreur('Annonce introuvable ou non publiée', 404)}
    return enregistrer({
        motif: texte,
        auteur: auteurId,
        annonce: annonceId});
}

async function signalerCommentaire(annonceId,commentaireId,motif,auteurId){
    verifierIdentifiant(annonceId);
    verifierIdentifiant(commentaireId);
    const texte=verifierMotif(motif);
    const annonce=await signalementRepo.trouverAnnoncePubliee(annonceId);
    if (!annonce){throw erreur('Annonce introuvable ou non publiée', 404)}
    const commentaire=await signalementRepo.trouverCommentairePublie(commentaireId,annonceId);
    if (!commentaire){throw erreur('Commentaire introuvable', 404)}
    return enregistrer({motif: texte,auteur: auteurId,commentaire: commentaireId});
}

module.exports = {
    signalerAnnonce,
    signalerCommentaire
};