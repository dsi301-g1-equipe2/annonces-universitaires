import { Service } from '@angular/core';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PageAnnonces } from '../models/page-annonces';
import { Annonce } from '../models/annonce';
@Service()
export class AnnonceService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${this.auth.apiUrl}/api/announcements`;
  feed(page = 1, limit = 10) {
    return this.http.get<PageAnnonces>(this.base, { params: { page, limit } });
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
}
