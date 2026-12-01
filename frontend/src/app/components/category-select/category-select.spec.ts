import { TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategorySelect } from './category-select';
import { AuthService } from '../../core/auth.service';

describe('CategorySelect', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CategorySelect],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('affiche les catégories de l\'API et reste invalide tant qu\'aucune n\'est choisie', () => {
    const fixture = TestBed.createComponent(CategorySelect);
    const control = new FormControl('', { nonNullable: true, validators: [Validators.required] });
    fixture.componentRef.setInput('control', control);
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    const api = TestBed.inject(AuthService).apiUrl;
    http.expectOne(`${api}/api/categories`).flush([
      { _id: '1', nom: 'Club' },
      { _id: '2', nom: 'Sport' },
    ]);
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('option');
    expect(options.length).toBe(3); 
    expect(control.invalid).toBe(true);
  });
});