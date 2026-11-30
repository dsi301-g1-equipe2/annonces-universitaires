import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AnnonceDetail } from './annonce-detail';

describe('AnnonceDetail', () => {
  let component: AnnonceDetail;
  let fixture: ComponentFixture<AnnonceDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnnonceDetail],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnonceDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});