import { Component, inject, OnInit, signal } from '@angular/core';
import { AnnonceService } from '../../core/annonce-service';
import { Annonce } from '../../models/annonce';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  imports: [DatePipe,RouterLink],
  selector: 'app-mes-annonces',
  styleUrl: './mes-annonces.css',
  templateUrl: './mes-annonces.html',
})
export class MesAnnonces implements OnInit {
  private service = inject(AnnonceService);

  readonly items = signal<Annonce[]>([]);
  readonly erreur = signal<string | null>(null);

  ngOnInit() {
    this.service.mine().subscribe({
      next: (r) => this.items.set(r.items),
      error: () => this.erreur.set('Impossible de charger vos annonces.'),
    });
  }

  libelle(statut?: string) {
    return statut === 'PUBLIEE' ? 'Publiée' : statut === 'REFUSEE' ? 'Refusée' : 'En attente';
  }
}
