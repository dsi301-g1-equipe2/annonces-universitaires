import { Component, inject, OnInit, signal } from '@angular/core';
import { AnnonceService } from '../../core/annonce-service';
import { Annonce } from '../../models/annonce';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Categorie } from '../../models/categorie';

@Component({
  imports: [RouterLink,DatePipe],
  selector: 'app-feed',
  styleUrl: './feed.css',
  templateUrl: './feed.html',
})
export class Feed implements OnInit {
  private service = inject(AnnonceService);

  readonly items = signal<Annonce[]>([]);
  readonly categories = signal<Categorie[]>([]);
  readonly categorie = signal('');
  readonly recherche = signal('');
  readonly page = signal(1);
  readonly totalPages = signal(1);
  readonly erreur = signal<string | null>(null);

  ngOnInit() {
    this.service.categories().subscribe({ next: (c) => this.categories.set(c), error: () => {} });
    this.charger(1);
  }
  choisir(id: string) {
    this.categorie.set(id);
    this.charger(1);
  }

  chercher(mot: string) {
    this.recherche.set(mot.trim());
    this.charger(1);
  }

  charger(p: number) {
    this.erreur.set(null);
    this.service.feed(p, 10, this.categorie(), this.recherche()).subscribe({      next: (r) => {
        this.items.set(r.items);
        this.page.set(r.page);
        this.totalPages.set(r.totalPages);
      },
      error: () => this.erreur.set('Impossible de charger le feed.'),
    });
  }
}
