import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth-guard';
import { Espace } from './pages/espace/espace';
import { Login } from './pages/login/login';
import { Inscription } from './pages/inscription/inscription';
import { AnnonceCreer } from './pages/annonce-creer/annonce-creer'
import { Feed } from './pages/feed/feed';
import { MesAnnonces } from './pages/mes-annonces/mes-annonces';
import { AnnonceDetail } from './pages/annonce-detail/annonce-detail';

import { Notifications } from './pages/notifications/notifications';
import { AnnonceModifier } from './pages/annonce-modifier/annonce-modifier'
import { Profil } from './pages/profil/profil';
export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'inscription', component: Inscription },
  { path: 'espace', component: Espace, canActivate: [authGuard] },
   { path: 'feed', component: Feed, canActivate: [authGuard] },
  { path: 'annonces/nouvelle', component: AnnonceCreer, canActivate: [authGuard] },
  { path: 'mes-annonces', component: MesAnnonces, canActivate: [authGuard] },
  { path: 'annonces/:id', component: AnnonceDetail, canActivate: [authGuard] },
  { path: 'notifications', component: Notifications, canActivate: [authGuard] },
    { path: 'annonces/:id/modifier', component: AnnonceModifier, canActivate: [authGuard] },
  { path: 'profil', component: Profil, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'espace' },
  { path: '**', redirectTo: 'espace' },
 
];
