const mongoose = require('mongoose');
const repo = require('../repositories/notificationRepository');
const erreur = require('../util/erreur');

const MAX = 500; 


async function notifier(destinataire, type, annonce, message) {
  try {
    return await repo.creer({ destinataire, type, annonce, message: String(message).slice(0, MAX) });
  } catch (err) {
    console.error('Notification non envoyée :', err.message);
    return null;
  }
}

async function mesNotifications(destinataire) {
  const [items, nonLues] = await Promise.all([
    repo.listerParDestinataire(destinataire),
    repo.compterNonLues(destinataire),
  ]);
  return { items, nonLues };
}

async function marquerLue(id, destinataire) {
  if (!mongoose.isValidObjectId(id)) throw erreur('Notification introuvable', 404);
  const notification = await repo.marquerLue(id, destinataire);
  if (!notification) throw erreur('Notification introuvable', 404);
  return notification;
}
async function notifierNouveauCommentaire(annonce, commentateur) {
  const auteurId = annonce.auteur?._id ?? annonce.auteur;
  if (String(auteurId) === String(commentateur._id)) return null;
  const titre = String(annonce.titre).slice(0, 80);

  return notifier(
    auteurId,
    'NOUVEAU_COMMENTAIRE',
    annonce._id,
    `${commentateur.prenom} ${commentateur.nom} a commenté votre annonce « ${annonce.titre} » : /annonces/${annonce._id}`,
  );
}
module.exports = { notifier, mesNotifications, marquerLue, notifierNouveauCommentaire };