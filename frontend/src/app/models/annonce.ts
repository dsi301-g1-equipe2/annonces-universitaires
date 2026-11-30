export interface Annonce {
 _id: string;
  titre: string;
  description: string;
  categorie?: { _id: string; nom: string };
  auteur?: { nom: string; prenom: string };
  statut?: 'EN_ATTENTE' | 'PUBLIEE' | 'REFUSEE';
  motifRefus?: string;
  medias?: { type: 'PHOTO' | 'VIDEO'; url: string }[];
  createdAt: string;
}
