
require('dotenv').config();

const mongoose = require('mongoose');
const Announcement = require('../backend/src/models/Annonce');

const BASE = 'http://localhost:' + (process.env.PORT || 3000);

const h = {
    'Content-Type': 'application/json'
};

// Compte étudiant qui fonctionne
const ETUDIANT1 = {
    email: 'mariem@isetch.tn',
    motDePasse: 'Etudiant123!'
};

// ==========================================
// Fonction pour envoyer les requêtes HTTP
// ==========================================

async function request(url, options = {}) {
    const response = await fetch(BASE + url, options);
    const text = await response.text();

    let data;

    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = text;
    }

    return {
        status: response.status,
        data
    };
}

// ==========================================
// Fonction principale
// ==========================================

async function main() {

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connecté');

    // ======================================
    // 1. CONNEXION
    // ======================================

    const login = await request('/api/auth/login', {
        method: 'POST',
        headers: h,
        body: JSON.stringify(ETUDIANT1)
    });

    if (login.status !== 200 || !login.data.token) {
        throw new Error('Connexion impossible : ' +
            JSON.stringify(login.data));
    }

    const auth = {
        Authorization: 'Bearer ' + login.data.token
    };

    console.log('Étudiant connecté');

    // ======================================
    // 2. RECUPERER UNE ANNONCE PUBLIEE
    // ======================================

    const annonce = await Announcement.findOne({
        statut: 'PUBLIEE'
    });

    if (!annonce) {
        throw new Error('Aucune annonce publiée dans MongoDB');
    }

    const annonceId = String(annonce._id);

    console.log('Annonce publiée trouvée :', annonceId);

    // ======================================
    // US31 : REPONDRE A UN COMMENTAIRE
    // ======================================

    console.log('\n========== TEST US31 ==========');

    // Etape 1 : créer un commentaire parent

    const parentResponse = await request(
        `/api/announcements/${annonceId}/comments`,
        {
            method: 'POST',
            headers: { ...h, ...auth },
            body: JSON.stringify({
                contenu: 'Commentaire parent pour tester US31'
            })
        }
    );

    console.log(
        'CREATION PARENT:',
        parentResponse.status,
        parentResponse.data
    );

    if (parentResponse.status !== 201) {
        throw new Error('Création du commentaire parent échouée');
    }

    const parentId = parentResponse.data._id;

    // Etape 2 : répondre au commentaire parent

    const replyResponse = await request(
        `/api/announcements/${annonceId}/comments/${parentId}/replies`,
        {
            method: 'POST',
            headers: { ...h, ...auth },
            body: JSON.stringify({
                contenu: 'Réponse au commentaire parent - US31'
            })
        }
    );

    console.log(
        'AJOUT REPONSE:',
        replyResponse.status,
        replyResponse.data
    );

    if (replyResponse.status !== 201) {
        throw new Error('Ajout de réponse échoué');
    }

    const replyId = replyResponse.data._id;

    // Etape 3 : récupérer les commentaires

    const listResponse = await request(
        `/api/announcements/${annonceId}/comments`,
        {
            headers: auth
        }
    );

    console.log('LISTE COMMENTAIRES:', listResponse.status);

    if (listResponse.status !== 200) {
        throw new Error('Impossible de récupérer les commentaires');
    }

    // Accepter les deux formats possibles
    const comments = Array.isArray(listResponse.data)
        ? listResponse.data
        : listResponse.data.commentaires || [];

    // Retrouver le commentaire parent
    const parent = comments.find(
        c => String(c._id) === String(parentId)
    );

    if (!parent) {
        console.log('LISTE RECUE:', JSON.stringify(comments, null, 2));
        throw new Error('Commentaire parent non retrouvé');
    }

    // Vérifier que la réponse est bien rattachée au parent
    const reponses = parent.reponses || [];

    const replyFound = reponses.find(
        r => String(r._id) === String(replyId)
    );

    if (!replyFound) {
        console.log(
            'COMMENTAIRE PARENT:',
            JSON.stringify(parent, null, 2)
        );

        throw new Error('Réponse non retrouvée dans le commentaire parent');
    }

    console.log('US31 REUSSIE : réponse enregistrée et rattachée au parent');

    // ======================================
    // US33 : SUPPRIMER SON PROPRE COMMENTAIRE
    // ======================================

    console.log('\n========== TEST US33 ==========');

    // Etape 1 : créer un commentaire à supprimer

    const commentResponse = await request(
        `/api/announcements/${annonceId}/comments`,
        {
            method: 'POST',
            headers: { ...h, ...auth },
            body: JSON.stringify({
                contenu: 'Commentaire à supprimer pour tester US33'
            })
        }
    );

    console.log(
        'CREATION COMMENTAIRE:',
        commentResponse.status,
        commentResponse.data
    );

    if (commentResponse.status !== 201) {
        throw new Error('Création du commentaire US33 échouée');
    }

    const commentId = commentResponse.data._id;

    // Etape 2 : supprimer le commentaire par son auteur

    const deleteResponse = await request(
        `/api/announcements/${annonceId}/comments/${commentId}`,
        {
            method: 'DELETE',
            headers: auth
        }
    );

    console.log(
        'SUPPRESSION:',
        deleteResponse.status,
        deleteResponse.data
    );

    if (deleteResponse.status !== 200) {
        throw new Error('Suppression du commentaire échouée');
    }

    // Etape 3 : vérifier la suppression logique dans MongoDB

    const commentaireDb = await mongoose.connection
        .collection('commentaires')
        .findOne({
            _id: new mongoose.Types.ObjectId(commentId)
        });

    if (!commentaireDb) {
        throw new Error('Commentaire introuvable dans MongoDB');
    }

    if (commentaireDb.masque !== true) {
        throw new Error('Le commentaire n est pas masqué');
    }

    console.log('US33 REUSSIE : commentaire masqué dans MongoDB');

    console.log('Contenu conservé :', commentaireDb.contenu);

    // ======================================
    // RESULTAT FINAL
    // ======================================

    console.log('\n====================================');
    console.log('          RESULTAT DES TESTS');
    console.log('====================================');

    console.log('US31 : REPONDRE A UN COMMENTAIRE : OK');
    console.log('US33 : SUPPRIMER SON COMMENTAIRE : OK');

    console.log('====================================');
    console.log('       TOUS LES TESTS REUSSIS');
    console.log('====================================');
}

// ==========================================
// EXECUTION
// ==========================================

main()
    .catch(error => {
        console.error('\nERREUR DE TEST :', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
