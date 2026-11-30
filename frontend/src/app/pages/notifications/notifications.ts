import { Component, inject, OnInit, signal } from '@angular/core';
import { Notif } from '../../models/notification';
import { NotificationService } from '../../core/notification-service';
import { DatePipe } from '@angular/common';

@Component({
  imports: [DatePipe],
  selector: 'app-notifications',
  styleUrl: './notifications.css',
  templateUrl: './notifications.html',
})
export class Notifications implements OnInit {
  private service = inject(NotificationService);

  readonly items = signal<Notif[]>([]);
  readonly erreur = signal<string | null>(null);
  readonly nonLues = this.service.nonLues;

  ngOnInit() {
    this.service.charger().subscribe({
      next: (r) => this.items.set(r.items),
      error: () => this.erreur.set('Impossible de charger vos notifications.'),
    });
  }

  marquerLue(n: Notif) {
    if (n.lue) return;
    this.service.marquerLue(n._id).subscribe({
      next: () => this.items.update((l) => l.map((x) => (x._id === n._id ? { ...x, lue: true } : x))),
    });
  }
}