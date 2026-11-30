import { Component, inject, signal } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { AuthService } from '../../core/auth.service'

const TYPES = ['image/jpeg', 'image/png', 'video/mp4']
const TAILLE_MAX_MO = 20

@Component({
  selector: 'app-annonce-modifier',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './annonce-modifier.html',
  styleUrl: '../annonce-creer/annonce-creer.css',
})
export class AnnonceModifier {
  private http = inject(HttpClient)
  private fb = inject(FormBuilder)

  // meme adresse que l'intercepteur d'Anissa, sinon le token n'est pas ajoute
  api = inject(AuthService).apiUrl
  id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? ''

  form = this.fb.nonNullable.group({
    titre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    categorie: ['', Validators.required],
    date: ['', Validators.required],
  })

  categories = signal<any[]>([])
  annonce = signal<any>(null)
  medias = signal<any[]>([])
  message = signal('')
  erreur = signal('')
  erreurMedia = signal('')
  fichiers: File[] = []

  constructor() {
    this.http.get<any[]>(`${this.api}/api/categories`).subscribe((r) => this.categories.set(r))

    // on recupere mon annonce (meme en attente) avec ma route GET /:id/modifier
    this.http.get<any>(`${this.api}/api/announcements/${this.id}/modifier`).subscribe({
      next: (a) => {
        this.annonce.set(a)
        this.medias.set(a.medias ?? [])
        this.form.setValue({
          titre: a.titre,
          description: a.description,
          categorie: a.categorie?._id ?? a.categorie,
          date: a.date ? String(a.date).slice(0, 10) : '',
        })
      },
      error: (err) => this.erreur.set(err.error?.erreur ?? 'Impossible de charger l\'annonce'),
    })
  }

  // US20
  enregistrer() {
    this.message.set('')
    this.erreur.set('')
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }
    this.http.put<any>(`${this.api}/api/announcements/${this.id}`, this.form.getRawValue()).subscribe({
      next: (a) => {
        this.annonce.set(a)
        this.message.set('Modifications enregistrées. L\'annonce repasse en attente de validation.')
      },
      error: (err) => this.erreur.set(err.error?.erreur ?? 'Impossible de joindre le serveur'),
    })
  }

  // US21 : possible seulement une fois l'annonce publiee
  publiee() {
    return ['PUBLIEE', 'RETROUVE', 'TERMINE'].includes(this.annonce()?.statut)
  }

  changerStatut(statut: string) {
    this.http.patch<any>(`${this.api}/api/announcements/${this.id}/statut`, { statut }).subscribe({
      next: (a) => {
        this.annonce.set(a)
        this.message.set('Statut mis à jour.')
      },
      error: (err) => this.erreur.set(err.error?.erreur ?? 'Impossible de changer le statut'),
    })
  }

  // US19 : ajouter / retirer des medias
  choisirFichiers(event: Event) {
    const liste = Array.from((event.target as HTMLInputElement).files ?? [])
    this.erreurMedia.set('')
    this.fichiers = []
    for (const f of liste) {
      if (!TYPES.includes(f.type)) return this.erreurMedia.set(`${f.name} : format non autorisé (JPG, PNG ou MP4)`)
      if (f.size > TAILLE_MAX_MO * 1024 * 1024) return this.erreurMedia.set(`${f.name} : trop volumineux (maximum ${TAILLE_MAX_MO} Mo)`)
    }
    this.fichiers = liste
  }

  envoyerMedias() {
    if (this.fichiers.length === 0) return this.erreurMedia.set('Choisissez au moins un fichier')
    const donnees = new FormData()
    for (const f of this.fichiers) donnees.append('medias', f)
    this.http.post<any[]>(`${this.api}/api/announcements/${this.id}/medias`, donnees).subscribe({
      next: (m) => {
        this.medias.set(m)
        this.fichiers = []
      },
      error: (err) => this.erreurMedia.set(err.error?.erreur ?? 'Envoi impossible'),
    })
  }

  retirer(mediaId: string) {
    this.http.delete<any[]>(`${this.api}/api/announcements/${this.id}/medias/${mediaId}`).subscribe({
      next: (m) => this.medias.set(m),
      error: (err) => this.erreurMedia.set(err.error?.erreur ?? 'Suppression impossible'),
    })
  }
}
