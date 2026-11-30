import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { Notif } from '../models/notification';
import { tap } from 'rxjs';

@Service()
export class NotificationService {
    private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${this.auth.apiUrl}/api/notifications`;

  readonly nonLues = signal(0);

  charger() {
    return this.http
      .get<{ items: Notif[]; nonLues: number }>(this.base)
      .pipe(tap((r) => this.nonLues.set(r.nonLues)));
  }

  marquerLue(id: string) {
    return this.http
      .patch<Notif>(`${this.base}/${id}/lue`, {})
      .pipe(tap(() => this.nonLues.update((n) => Math.max(n - 1, 0))));
  }
}
