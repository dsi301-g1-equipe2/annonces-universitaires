import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { Etudiant } from '../models/etudiant';
import { AuthService } from './auth.service';

// US09 : mon profil (le signal auth.etudiant est mis à jour après chaque modification)
@Injectable({ providedIn: 'root' })
export class ProfilService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${this.auth.apiUrl}/api/me`;

  modifier(nom: string, prenom: string) {
    return this.http
      .put<{ etudiant: Etudiant }>(this.base, { nom, prenom })
      .pipe(tap((r) => this.auth.etudiant.set(r.etudiant)));
  }

  changerMotDePasse(ancienMotDePasse: string, nouveauMotDePasse: string) {
    return this.http.put<{ message: string }>(`${this.base}/password`, { ancienMotDePasse, nouveauMotDePasse });
  }

  changerPhoto(fichier: File) {
    const donnees = new FormData();
    donnees.append('photo', fichier);
    return this.http
      .post<{ etudiant: Etudiant }>(`${this.base}/photo`, donnees)
      .pipe(tap((r) => this.auth.etudiant.set(r.etudiant)));
  }

  supprimerPhoto() {
    return this.http
      .delete<{ etudiant: Etudiant }>(`${this.base}/photo`)
      .pipe(tap((r) => this.auth.etudiant.set(r.etudiant)));
  }
}
