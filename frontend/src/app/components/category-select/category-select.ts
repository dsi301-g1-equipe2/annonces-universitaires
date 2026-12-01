import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CategoriesService } from '../../core/categories.service';
import { Categorie } from '../../models/categorie';

@Component({
  selector: 'app-category-select',
  imports: [ReactiveFormsModule],
  templateUrl: './category-select.html',
})
export class CategorySelect implements OnInit {
  private service = inject(CategoriesService);

  // Le FormControl du formulaire parent (obligatoire côté parent : Validators.required)
  readonly control = input.required<FormControl<string>>();

  readonly categories = signal<Categorie[]>([]);
  readonly erreur = signal('');

  ngOnInit() {
    this.service.lister().subscribe({
      next: (c) => this.categories.set(c),
      error: () => this.erreur.set('Impossible de charger les catégories'),
    });
  }
}