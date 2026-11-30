import { Service } from '@angular/core';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PageAnnonces } from '../models/page-annonces';
@Service()
export class AnnonceService {
    private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${this.auth.apiUrl}/api/announcements`;
  feed(page = 1, limit = 10) {
    return this.http.get<PageAnnonces>(this.base, { params: { page, limit } });
  }
}
