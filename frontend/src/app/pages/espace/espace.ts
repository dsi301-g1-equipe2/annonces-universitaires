import { Component, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { NotificationService } from '../../core/notification-service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-espace',
  styleUrl: './espace.css',
  templateUrl: './espace.html',
})
export class Espace implements OnInit {
   readonly auth = inject(AuthService);
  readonly erreur = signal<string | null>(null);
  readonly notifs = inject(NotificationService);
  ngOnInit() {
    this.auth.me().subscribe({
      error: () => this.erreur.set('Impossible de charger votre profil.'),
    });
    this.notifs.charger().subscribe({ error: () => {} });
  }
}