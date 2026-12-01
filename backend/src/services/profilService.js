const fs = require('fs/promises')
const path = require('path')
const crypto = require('crypto')
const etudiantRepository = require('../repositories/etudiantRepository')
const { UPLOAD_DIR } = require('./announcementService')
const erreur = require('../util/erreur')

const NOM_VALIDE = /^[\p{L}][\p{L}\s'’-]*$/u

async function trouverEtudiant(id) {
  const etudiant = await etudiantRepository.trouverParId(id)
  if (!etudiant) throw erreur('Étudiant introuvable', 404)
  return etudiant
}

function verifierNom(valeur, libelle) {
  const v = String(valeur ?? '').trim()
  if (v.length < 2 || v.length > 50) throw erreur(`${libelle} : entre 2 et 50 caractères`, 400)
  if (!NOM_VALIDE.test(v)) throw erreur(`${libelle} : lettres, espaces, apostrophes et tirets uniquement`, 400)
  return v
}

// US09 : modifier mon profil (l'e-mail institutionnel et le statut ne sont pas modifiables)
async function modifier(id, donnees = {}) {
  const nom = verifierNom(donnees.nom, 'Nom')
  const prenom = verifierNom(donnees.prenom, 'Prénom')

  const etudiant = await trouverEtudiant(id)
  etudiant.nom = nom
  etudiant.prenom = prenom
  await etudiantRepository.sauvegarder(etudiant)
  return etudiant.toPublic()
}

async function changerMotDePasse(id, donnees = {}) {
  const { ancienMotDePasse, nouveauMotDePasse } = donnees
  if (typeof ancienMotDePasse !== 'string' || typeof nouveauMotDePasse !== 'string' || !ancienMotDePasse || !nouveauMotDePasse) {
    throw erreur('Ancien et nouveau mot de passe obligatoires', 400)
  }
  if (nouveauMotDePasse.length < 8) throw erreur('Le nouveau mot de passe doit contenir au moins 8 caractères', 400)

  const etudiant = await trouverEtudiant(id)
  if (!(await etudiant.checkPassword(ancienMotDePasse))) throw erreur('Ancien mot de passe incorrect', 400)
  if (ancienMotDePasse === nouveauMotDePasse) throw erreur("Le nouveau mot de passe doit être différent de l'ancien", 400)

  etudiant.motDePasse = nouveauMotDePasse // haché par le pre('save') du modèle
  await etudiantRepository.sauvegarder(etudiant)
}

// supprime l'ancien fichier sans jamais faire échouer la requête
async function supprimerFichier(url) {
  if (!url) return
  try {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(url)))
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('Suppression de la photo impossible :', err.message)
  }
}

async function changerPhoto(id, fichier) {
  if (!fichier) throw erreur('Aucun fichier reçu (champ "photo")', 400)
  const etudiant = await trouverEtudiant(id)

  const ext = fichier.mimetype === 'image/png' ? '.png' : '.jpg'
  const nom = `profil-${crypto.randomUUID()}${ext}`
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, nom), fichier.buffer)

  const ancienne = etudiant.photo
  etudiant.photo = '/uploads/medias/' + nom
  await etudiantRepository.sauvegarder(etudiant)
  await supprimerFichier(ancienne)
  return etudiant.toPublic()
}

async function supprimerPhoto(id) {
  const etudiant = await trouverEtudiant(id)
  const ancienne = etudiant.photo
  etudiant.photo = undefined
  await etudiantRepository.sauvegarder(etudiant)
  await supprimerFichier(ancienne)
  return etudiant.toPublic()
}

module.exports = { modifier, changerMotDePasse, changerPhoto, supprimerPhoto }
