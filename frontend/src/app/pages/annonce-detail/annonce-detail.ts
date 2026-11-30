import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AnnonceService } from '../../core/annonce-service';
import { Annonce } from '../../models/annonce';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-annonce-detail',
  styleUrl: './annonce-detail.css',
  templateUrl: './annonce-detail.html',
})
export class AnnonceDetail implements OnInit {
  private service = inject(AnnonceService);
  private route = inject(ActivatedRoute);

  readonly annonce = signal<Annonce | null>(null);
  readonly erreur = signal<string | null>(null);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.service.detail(id).subscribe({
      next: (a) => this.annonce.set(a),
      error: () => this.erreur.set('Annonce introuvable.'),
    });
  }
}
