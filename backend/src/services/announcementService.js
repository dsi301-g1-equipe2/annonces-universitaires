// --- Anissa ---
function pagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 50);
  return { page, limit, skip: (page - 1) * limit };
}

async function feed(query) {
  const { page, limit, skip } = pagination(query);
  const filtre = { statut: 'PUBLIEE' };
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

module.exports = { verifierAnnonce, trouverMonAnnonce, creer, ajouterMedias, retirerMedia, feed, mesAnnonces, detail, UPLOAD_DIR }