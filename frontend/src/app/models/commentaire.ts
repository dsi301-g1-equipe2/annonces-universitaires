export interface Commentaire {
    _id: string;
    contenu: string;
    date: string;
    masque: boolean;
    auteur: {
        _id: string;
        nom: string;
        prenom: string;
    };
}