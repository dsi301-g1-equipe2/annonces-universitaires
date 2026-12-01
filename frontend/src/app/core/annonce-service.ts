import { Service } from '@angular/core';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PageAnnonces } from '../models/page-annonces';
import { Annonce } from '../models/annonce';
import { Categorie } from '../models/categorie';
import { map } from 'rxjs';
@Service()
export class AnnonceService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${this.auth.apiUrl}/api/announcements`;
  feed(page = 1, limit = 10, categorie = '', q = '') {
  const params: Record<string, string | number> = { page, limit };
  if (categorie) params['categorie'] = categorie;
  // US24 : mot-cle de recherche
  if (q) params['q'] = q;
  return this.http.get<PageAnnonces>(this.base, { params });
}
categories() {
  return this.http
    .get<Categorie[] | { items: Categorie[] }>(`${this.auth.apiUrl}/api/categories`)
    .pipe(map((r) => (Array.isArray(r) ? r : r.items)));
}
  mine() {
    return this.http.get<{ items: Annonce[] }>(`${this.base}/mine`);
  }
  detail(id: string) {
    return this.http.get<Annonce>(`${this.base}/${id}`);
  }

  listerCommentaires(id: string) {
    return this.http.get<any[]>(`${this.base}/${id}/comments`);
  }
  ajouterCommentaire(id: string, contenu: string) {
    return this.http.post(`${this.base}/${id}/comments`, { contenu });
  }
  supprimerCommentaire(id:string,commentId:string){
    return this.http.delete(`${this.base}/${id}/comments/${commentId}`)
  }
  repondreCommentaire(id:string,commentId:string,contenu:string){
    return this.http.post(`${this.base}/${id}/comments/${commentId}/replies`,{contenu})
  }
signalerAnnonce(id: string, motif: string){
    return this.http.post(`${this.auth.apiUrl}/api/announcements/${id}/signalements`,{motif})
}
signalerCommentaire(annonceId: string,commentaireId: string,motif: string){
    return this.http.post(`${this.auth.apiUrl}/api/announcements/${annonceId}/comments/${commentaireId}/signalements`,{motif})}
}
