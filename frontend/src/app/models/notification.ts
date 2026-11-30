export interface Notif {
     _id: string;
  type: 'VALIDATION_ANNONCE' | 'REFUS_ANNONCE' | 'NOUVEAU_COMMENTAIRE' | 'REFUS_INSCRIPTION';
  message: string;
  lue: boolean;
  annonce?: { _id: string; titre: string };
  dateEnvoi: string;
}
