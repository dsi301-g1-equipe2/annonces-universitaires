import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ProfilService } from '../../core/profil-service';

const TYPES_PHOTO = ['image/jpeg', 'image/png'];
const TAILLE_MAX_MO = 2;
const NOM_VALIDE = /^[\p{L}][\p{L}\s'’-]*$/u;

const STATUTS: Record<string, string> = {
  ACTIF: 'Actif',
  EN_ATTENTE: 'En attente',
  REFUSE: 'Refusé',
  SUSPENDU: 'Suspendu',
  BLOQUE: 'Bloqué',
};

function memeMotDePasse(g: AbstractControl): ValidationErrors | null {
  return g.get('nouveau')?.value === g.get('confirmation')?.value ? null : { different: true };
}

@Component({
  selector: 'app-profil',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './profil.html',
  styleUrl: './profil.css',
})
export class Profil implements OnInit {
  private fb = inject(FormBuilder);
  private profil = inject(ProfilService);
  readonly auth = inject(AuthService);
  readonly api = this.auth.apiUrl;

  // --- informations personnelles
  readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(NOM_VALIDE)]],
    prenom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(NOM_VALIDE)]],
  });
  readonly envoi = signal(false);
  readonly message = signal('');
  readonly erreur = signal('');

  // --- photo
  fichier: File | null = null;
  readonly apercu = signal('');
  readonly envoiPhoto = signal(false);
  readonly messagePhoto = signal('');
  readonly erreurPhoto = signal('');

  // --- mot de passe
  readonly formMdp = this.fb.nonNullable.group(
    {
      ancien: ['', Validators.required],
      nouveau: ['', [Validators.required, Validators.minLength(8)]],
      confirmation: ['', Validators.required],
    },
    { validators: memeMotDePasse },
  );
  readonly envoiMdp = signal(false);
  readonly messageMdp = signal('');
  readonly erreurMdp = signal('');

  readonly erreurChargement = signal('');

  readonly photoUrl = computed(() => {
    const photo = this.auth.etudiant()?.photo;
    return photo ? this.api + photo : '';
  });
  readonly initiales = computed(() => {
    const e = this.auth.etudiant();
    return e ? `${e.prenom.charAt(0)}${e.nom.charAt(0)}`.toUpperCase() : '';
  });

  libelleStatut(statut?: string) {
    return STATUTS[statut ?? ''] ?? statut ?? '';
  }

  ngOnInit() {
    this.auth.me().subscribe({
      next: (r) => this.form.setValue({ nom: r.etudiant.nom, prenom: r.etudiant.prenom }),
      error: () => this.erreurChargement.set('Impossible de charger votre profil.'),
    });
  }

  // US09 : modifier nom / prénom
  enregistrer() {
    this.message.set('');
    this.erreur.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nom, prenom } = this.form.getRawValue();
    this.envoi.set(true);
    this.profil.modifier(nom.trim(), prenom.trim()).subscribe({
      next: (r) => {
        this.form.setValue({ nom: r.etudiant.nom, prenom: r.etudiant.prenom });
        this.message.set('Profil mis à jour.');
        this.envoi.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.erreur.set(err.error?.erreur ?? 'Impossible de joindre le serveur');
        this.envoi.set(false);
      },
    });
  }

  // photo de profil : on vérifie le fichier avant l'envoi et on affiche un aperçu
  choisirPhoto(event: Event) {
    const f = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.fichier = null;
    this.erreurPhoto.set('');
    this.messagePhoto.set('');
    const ancien = this.apercu();
    if (ancien) URL.revokeObjectURL(ancien);
    this.apercu.set('');
    if (!f) return;

    if (!TYPES_PHOTO.includes(f.type)) {
      this.erreurPhoto.set('Format accepté : JPG ou PNG');
    } else if (f.size > TAILLE_MAX_MO * 1024 * 1024) {
      this.erreurPhoto.set(`Fichier trop volumineux (maximum ${TAILLE_MAX_MO} Mo)`);
    } else {
      this.fichier = f;
      this.apercu.set(URL.createObjectURL(f));
    }
  }

  envoyerPhoto() {
    if (!this.fichier) {
      this.erreurPhoto.set('Choisissez une photo');
      return;
    }
    this.envoiPhoto.set(true);
    this.erreurPhoto.set('');
    this.profil.changerPhoto(this.fichier).subscribe({
      next: () => {
        this.fichier = null;
        this.apercu.set('');
        this.messagePhoto.set('Photo mise à jour.');
        this.envoiPhoto.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.erreurPhoto.set(err.error?.erreur ?? 'Envoi impossible');
        this.envoiPhoto.set(false);
      },
    });
  }

  retirerPhoto() {
    this.erreurPhoto.set('');
    this.messagePhoto.set('');
    this.profil.supprimerPhoto().subscribe({
      next: () => this.messagePhoto.set('Photo supprimée.'),
      error: (err: HttpErrorResponse) => this.erreurPhoto.set(err.error?.erreur ?? 'Suppression impossible'),
    });
  }

  changerMotDePasse() {
    this.messageMdp.set('');
    this.erreurMdp.set('');
    if (this.formMdp.invalid) {
      this.formMdp.markAllAsTouched();
      return;
    }
    const { ancien, nouveau } = this.formMdp.getRawValue();
    this.envoiMdp.set(true);
    this.profil.changerMotDePasse(ancien, nouveau).subscribe({
      next: (r) => {
        this.formMdp.reset();
        this.messageMdp.set(r.message);
        this.envoiMdp.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.erreurMdp.set(err.error?.erreur ?? 'Impossible de joindre le serveur');
        this.envoiMdp.set(false);
      },
    });
  }
}
