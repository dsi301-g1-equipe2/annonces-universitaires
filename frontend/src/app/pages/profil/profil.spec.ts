import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Profil } from './profil';

describe('Profil', () => {
  let component: Profil;
  let fixture: ComponentFixture<Profil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profil],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Profil);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('refuse un nom trop court', () => {
    component.form.setValue({ nom: 'A', prenom: 'Sami' });
    expect(component.form.invalid).toBe(true);
  });

  it('refuse deux mots de passe différents', () => {
    component.formMdp.setValue({ ancien: 'abc', nouveau: 'MotDePasse1', confirmation: 'Autre1234' });
    expect(component.formMdp.hasError('different')).toBe(true);
  });
});
