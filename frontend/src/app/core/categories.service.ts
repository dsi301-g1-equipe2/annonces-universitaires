import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Categorie } from '../models/categorie';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  // US16 : liste des catégories [{ _id, nom }]
  lister() {
    return this.http.get<Categorie[]>(`${this.auth.apiUrl}/api/categories`);
  }
}