import { Component, inject, signal } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { RouterLink } from '@angular/router'

const API_URL = location.hostname === 'localhost'
  ? 'http://localhost:3000'
  : 'https://grp1-annonces-api-drc9cdemhpftduaw.austriaeast-01.azurewebsites.net'

const TYPES = ['image/jpeg', 'image/png', 'video/mp4']
const TAILLE_MAX_MO = 20

@Component({
  selector: 'app-annonce-creer',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './annonce-creer.html',
  styleUrl: './annonce-creer.css',
})
export class AnnonceCreer {
  private http = inject(HttpClient)
  private fb = inject(FormBuilder)

  api = API_URL

  form = this.fb.nonNullable.group({
    titre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    categorie: ['', Validators.required],
    date: ['', Validators.required],
  })

  categories = signal<any[]>([])
  annonceId = signal('')        // rempli une fois l'annonce creee -> on passe a l'etape 2 (medias)
  medias = signal<any[]>([])
  erreur = signal('')
  erreurMedia = signal('')
  envoi = signal(false)

  fichiers: File[] = []
  apercus = signal<{ nom: string, url: string, video: boolean }[]>([])

  constructor() {
    // liste des categories (route d'Arwa)
    this.http.get<any[]>(`${API_URL}/api/categories`).subscribe({
      next: (r) => this.categories.set(r),
      error: () => this.erreur.set('Impossible de charger les catégories'),
    })
  }

  creer() {
    this.erreur.set('')
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }
    this.envoi.set(true)
    this.http.post<any>(`${API_URL}/api/announcements`, this.form.getRawValue()).subscribe({
      next: (a) => {
        this.annonceId.set(a._id ?? a.id)
        this.envoi.set(false)
      },
      error: (err) => {
        this.erreur.set(err.error?.erreur ?? 'Impossible de joindre le serveur')
        this.envoi.set(false)
      },
    })
  }

  // on verifie les fichiers avant l'envoi et on prepare un apercu
  choisirFichiers(event: Event) {
    const liste = Array.from((event.target as HTMLInputElement).files ?? [])
    this.erreurMedia.set('')
    this.fichiers = []
    this.apercus.set([])

    for (const f of liste) {
      if (!TYPES.includes(f.type)) {
        this.erreurMedia.set(`${f.name} : format non autorisé (JPG, PNG ou MP4)`)
        return
      }
      if (f.size > TAILLE_MAX_MO * 1024 * 1024) {
        this.erreurMedia.set(`${f.name} : trop volumineux (maximum ${TAILLE_MAX_MO} Mo)`)
        return
      }
    }
    if (liste.length + this.medias().length > 5) {
      this.erreurMedia.set('5 médias maximum par annonce')
      return
    }

    this.fichiers = liste
    this.apercus.set(liste.map((f) => ({ nom: f.name, url: URL.createObjectURL(f), video: f.type === 'video/mp4' })))
  }

  envoyerMedias() {
    if (this.fichiers.length === 0) {
      this.erreurMedia.set('Choisissez au moins un fichier')
      return
    }
    const donnees = new FormData()
    for (const f of this.fichiers) donnees.append('medias', f)

    this.envoi.set(true)
    this.http.post<any[]>(`${API_URL}/api/announcements/${this.annonceId()}/medias`, donnees).subscribe({
      next: (m) => {
        this.medias.set(m)
        this.fichiers = []
        this.apercus.set([])
        this.envoi.set(false)
      },
      error: (err) => {
        this.erreurMedia.set(err.error?.erreur ?? 'Envoi impossible')
        this.envoi.set(false)
      },
    })
  }

  retirer(mediaId: string) {
    this.http.delete<any[]>(`${API_URL}/api/announcements/${this.annonceId()}/medias/${mediaId}`).subscribe({
      next: (m) => this.medias.set(m),
      error: (err) => this.erreurMedia.set(err.error?.erreur ?? 'Suppression impossible'),
    })
  }
}