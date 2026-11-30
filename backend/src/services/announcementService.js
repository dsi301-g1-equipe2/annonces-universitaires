const fs = require('fs/promises')
const path = require('path')
const crypto = require('crypto')
const mongoose = require('mongoose')
const announcementRepository = require('../repositories/announcementRepository')
const erreur = require('../util/erreur')


const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads/medias')
const ETATS = ['PUBLIEE', 'RETROUVE', 'TERMINE']

function verifierAnnonce(d) {
  const titre = String(d.titre || '').trim()
  const description = String(d.description || '').trim()

  if (titre.length < 3 || titre.length > 100) throw erreur('Le titre doit faire entre 3 et 100 caractères', 400)
  if (description.length < 10 || description.length > 2000) throw erreur('La description doit faire entre 10 et 2000 caractères', 400)
  if (!d.date || isNaN(new Date(d.date))) throw erreur('La date est obligatoire et doit être valide', 400)
  if (!mongoose.isValidObjectId(d.categorie)) throw erreur("Cette catégorie n'existe pas", 400)

  return { titre, description, date: new Date(d.date), categorie: d.categorie }
}

async function verifierCategorie(id) {
  const existe = await announcementRepository.categorieExiste(id)
  if (!existe) throw erreur("Cette catégorie n'existe pas", 400)
}

async function trouverMonAnnonce(id, auteurId) {
  let annonce = null
  if (mongoose.isValidObjectId(id)) annonce = await announcementRepository.trouverParId(id)
  if (!annonce) throw erreur('Annonce introuvable', 404)
  if (String(annonce.auteur) !== String(auteurId)) throw erreur("Vous n'êtes pas l'auteur de cette annonce", 403)
  return annonce
}

async function creer(donnees, auteurId) {
  const propre = verifierAnnonce(donnees)
  await verifierCategorie(propre.categorie)
  return announcementRepository.creer({ ...propre, auteur: auteurId, statut: 'EN_ATTENTE' })
}

// US20 : modifier mon annonce, elle repasse EN_ATTENTE pour etre re-moderee
async function modifier(id, donnees, auteurId) {
  const annonce = await trouverMonAnnonce(id, auteurId)
  const propre = verifierAnnonce(donnees)
  await verifierCategorie(propre.categorie)

  annonce.titre = propre.titre
  annonce.description = propre.description
  annonce.date = propre.date
  annonce.categorie = propre.categorie
  annonce.statut = 'EN_ATTENTE'
  annonce.motifRefus = undefined

  return announcementRepository.sauvegarder(annonce)
}

// US21 : l'auteur passe son annonce en Retrouvé ou Terminé, elle reste visible
async function changerStatut(id, statut, auteurId) {
  if (!ETATS.includes(statut)) throw erreur('Statut invalide (valeurs possibles : RETROUVE, TERMINE, PUBLIEE)', 400)
  const annonce = await trouverMonAnnonce(id, auteurId)
  if (!ETATS.includes(annonce.statut)) throw erreur("L'annonce doit d'abord être publiée par un agent", 400)
  annonce.statut = statut
  return announcementRepository.sauvegarder(annonce)
}

async function ajouterMedias(id, fichiers, auteurId) {
  const annonce = await trouverMonAnnonce(id, auteurId)
  if (!fichiers || fichiers.length === 0) throw erreur('Aucun fichier reçu (champ "medias")', 400)
  if (annonce.medias.length + fichiers.length > 5) throw erreur('5 médias maximum par annonce', 400)

  await fs.mkdir(UPLOAD_DIR, { recursive: true })

  for (const f of fichiers) {
    let ext = '.jpg'
    if (f.mimetype === 'image/png') ext = '.png'
    if (f.mimetype === 'video/mp4') ext = '.mp4'

    // nom aleatoire pour ne oas garder le nom envoye
    const nom = crypto.randomUUID() + ext
    await fs.writeFile(path.join(UPLOAD_DIR, nom), f.buffer)

    annonce.medias.push({ type: f.mimetype === 'video/mp4' ? 'VIDEO' : 'PHOTO', url: '/uploads/medias/' + nom })
  }

  await announcementRepository.sauvegarder(annonce)
  return annonce.medias
}

async function retirerMedia(id, mediaId, auteurId) {
  const annonce = await trouverMonAnnonce(id, auteurId)
  const media = mongoose.isValidObjectId(mediaId) ? annonce.medias.id(mediaId) : null
  if (!media) throw erreur('Média introuvable', 404)

  const nom = path.basename(media.url)
  media.deleteOne()
  await announcementRepository.sauvegarder(annonce)

  try {
    await fs.unlink(path.join(UPLOAD_DIR, nom))
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('Suppression du fichier impossible :', nom, err.message)
  }

  return annonce.medias
}
// --- Anissa ---
function pagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 50);
  return { page, limit, skip: (page - 1) * limit };
}

async function feed(query) {
  const { page, limit, skip } = pagination(query);
  const filtre = { statut: 'PUBLIEE' };
  Object.assign(filtre, filtreRecherche(query.q))
  if (query.categorie !== undefined && query.categorie !== '') {
    if (typeof query.categorie !== 'string' || !mongoose.isValidObjectId(query.categorie)) {
      throw erreur('Catégorie invalide', 400);
    }
    filtre.categorie = query.categorie;
  }
  const [items, total] = await Promise.all([
    announcementRepository.lister(filtre, skip, limit),
    announcementRepository.compter(filtre),
  ]);
  return { items, page, totalPages: Math.ceil(total / limit), total };
}
async function detail(id) {
  if (!mongoose.isValidObjectId(id)) throw erreur('Annonce introuvable', 404);
  const annonce = await announcementRepository.trouverPublieeParId(id);
  if (!annonce) throw erreur('Annonce introuvable', 404);
  return annonce;
}
const mesAnnonces = async (auteurId) => ({ items: await announcementRepository.listerParAuteur(auteurId) });

// US24 : filtre de recherche a ajouter au filtre du feed
function filtreRecherche(q) {
  const mot = String(q || '').trim()
  if (!mot) return {}
  // on echappe les caracteres speciaux sinon "c++" ou "(" font planter la recherche
  const echappe = mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return {
    $or: [
      { titre: { $regex: echappe, $options: 'i' } },
      { description: { $regex: echappe, $options: 'i' } },
    ],
  }
}

module.exports = {
  verifierAnnonce, trouverMonAnnonce, creer, modifier, changerStatut,
  ajouterMedias, retirerMedia, feed, mesAnnonces, detail,
  filtreRecherche, UPLOAD_DIR, ETATS,
}