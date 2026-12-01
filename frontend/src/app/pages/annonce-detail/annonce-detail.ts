import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AnnonceService } from '../../core/annonce-service';
import { Annonce } from '../../models/annonce';
import { Commentaire } from '../../models/commentaire';
import { AuthService } from '../../core/auth.service';

@Component({
  imports: [DatePipe, RouterLink, ReactiveFormsModule],
  selector: 'app-annonce-detail',
  styleUrl: './annonce-detail.css',
  templateUrl: './annonce-detail.html',
})
export class AnnonceDetail implements OnInit {
  private service = inject(AnnonceService);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  readonly annonce = signal<Annonce | null>(null);
  readonly erreur = signal<string | null>(null);
  commentaires = signal<any[]>([]);
  message = signal('');
  envoi = signal(false);

  suppressionEnCours=signal<string | null>(null)

  commentaireReponseId = signal<string | null>(null);
contenuReponse = signal('');
signalementEnCours = signal<{type: 'annonce' | 'commentaire';id: string;} | null>(null);

envoiSignalement = signal(false);
messageSignalement = signal('');
  annonceId = '';

  form = this.fb.nonNullable.group({
    contenu: ['', [
      Validators.required,
      Validators.minLength(1),
      Validators.maxLength(1000),]]})
  formSignalement = this.fb.nonNullable.group({
    motif:['',[Validators.required,Validators.minLength(5),Validators.maxLength(500)]]
});

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.annonceId = id;
    this.service.detail(id).subscribe({
      next: (a) => {
        this.annonce.set(a);
        this.chargerCommentaire();
      },
      error: () => this.erreur.set('Annonce introuvable.'),
    });
  }

  chargerCommentaire() {
    this.service.listerCommentaires(this.annonceId).subscribe({
      next: (data) => this.commentaires.set(data),
      error: () => this.message.set('Erreur lors du chargement des commentaires'),
    });
  }

  ajouterCommentaire() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.envoi.set(true);
    const contenu = this.form.getRawValue().contenu.trim();
    if (!contenu) {
      this.envoi.set(false);
      return;
    }
    this.service.ajouterCommentaire(this.annonceId, contenu).subscribe({
      next: () => {
        this.form.reset();
        this.message.set('Commentaire ajouté avec succès.');
        this.chargerCommentaire();
        this.envoi.set(false);
      },
      error: () => {
        this.message.set('Erreur lors de l’ajout du commentaire.');
        this.envoi.set(false);
      },
    });
  }

    estMonCommentaire(commentaire: Commentaire): boolean {
    const etudiant = this.auth.etudiant();
    return !!etudiant &&
      commentaire.auteur?._id === etudiant.id;
  }

  supprimerCommentaire(commentaire: Commentaire) {
    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer ce commentaire ?'
    );
    if (!confirmation) {
      return;
    }
    this.suppressionEnCours.set(commentaire._id);
    this.message.set('');
    this.service.supprimerCommentaire(
      this.annonceId,
      commentaire._id
    ).subscribe({
      next: () => {
        this.commentaires.update(liste =>
          liste.filter(c => c._id !== commentaire._id)
        );
        this.message.set('Votre commentaire a été supprimé.');
        this.suppressionEnCours.set(null);
      },
      error: (err) => {
        this.message.set(
          err.error?.erreur || 'Erreur lors de la suppression du commentaire.'
        );
        this.suppressionEnCours.set(null);
      },
    });
  }

  ouvrirReponse(commentaireId: string) {
  this.commentaireReponseId.set(commentaireId);
  this.contenuReponse.set('');
}

annulerReponse(){
  this.commentaireReponseId.set(null);
  this.contenuReponse.set('');
}

envoyerReponse(commentaireId: string) {
  const contenu = this.contenuReponse().trim();
  if (!contenu) {return;}

  this.service.repondreCommentaire(this.annonceId,commentaireId,contenu).subscribe({
    next: () => {
      this.annulerReponse();
      this.chargerCommentaire();
      this.message.set('Réponse ajoutée avec succès.');
    },
    error: () => {
      this.message.set('Erreur lors de l’ajout de la réponse.');
    }
  });
}

ouvrirSignalement(
    type: 'annonce' | 'commentaire',
    id: string
) {
    this.signalementEnCours.set({ type, id });
    this.formSignalement.reset();
    this.messageSignalement.set('');
}

annulerSignalement() {
    this.signalementEnCours.set(null);
    this.formSignalement.reset();
}

envoyerSignalement() {
    const cible = this.signalementEnCours();
    if (!cible || this.formSignalement.invalid) {
        this.formSignalement.markAllAsTouched();
        return;
    }
    const motif = this.formSignalement.getRawValue().motif.trim();
    if (motif.length < 5) {
        this.formSignalement.controls.motif.setErrors({
            minlength: true
        });
        return;
    }
    this.envoiSignalement.set(true);
    const requete = cible.type === 'annonce'
        ? this.service.signalerAnnonce(this.annonceId, motif)
        : this.service.signalerCommentaire(
            this.annonceId,
            cible.id,motif
        );requete.subscribe({
        next: () => {
            this.messageSignalement.set('Signalement envoyé.');
            this.signalementEnCours.set(null);
            this.formSignalement.reset();
            this.envoiSignalement.set(false);
        },
        error: (err) => {
            this.messageSignalement.set(
                err.error?.message || 'Erreur lors du signalement.'
            );
            this.envoiSignalement.set(false);
        }
    })
}
}