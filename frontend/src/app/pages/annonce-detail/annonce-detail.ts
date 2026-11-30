import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AnnonceService } from '../../core/annonce-service';
import { Annonce } from '../../models/annonce';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

@Component({
  imports: [DatePipe, RouterLink,ReactiveFormsModule],
  selector: 'app-annonce-detail',
  styleUrl: './annonce-detail.css',
  templateUrl: './annonce-detail.html',
})
export class AnnonceDetail implements OnInit {
  private service = inject(AnnonceService);
  private route = inject(ActivatedRoute);
  private fb=inject(FormBuilder)

  readonly annonce = signal<Annonce | null>(null);
  readonly erreur = signal<string | null>(null);
  commentaires=signal<any[]>([])
  message=signal('')
  envoi=signal(false)

  annonceId=''

  form=this.fb.nonNullable.group({
    contenu:['',[
      Validators.required,
      Validators.minLength(1),
      Validators.maxLength(1000)
    ]]
  })

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.annonceId=id
    this.service.detail(id).subscribe({
      next: (a) => {this.annonce.set(a)
      this.chargerCommentaire()
      },
      error: () => this.erreur.set('Annonce introuvable.'),
    });
  }

  chargerCommentaire(){
    this.service.listerCommentaires(this.annonceId).subscribe({
      next:(data)=>this.commentaires.set(data),
      error:()=>this.message.set('Erreur lors du chargement des commentaires')
    })
  }

  ajouterCommentaire(){
    if(this.form.invalid){
      this.form.markAllAsTouched()
      return
    }
    this.envoi.set(true)
    const contenu=this.form.getRawValue().contenu.trim()
    if(!contenu){
      this.envoi.set(false)
      return
    }
    this.service.ajouterCommentaire(this.annonceId,contenu).subscribe({
      next:()=>{
        this.form.reset()
        this.message.set('Commentaire ajouté avec succés.')
        this.chargerCommentaire()
        this.envoi.set(false)
      },
      error:()=>{
        this.message.set('Erreur lors de l’ajout du commentaire.')
        this.envoi.set(false)
      }
    })
  }
}
