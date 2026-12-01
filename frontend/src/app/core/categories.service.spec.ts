import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoriesService } from './categories.service';
import { AuthService } from './auth.service';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let http: HttpTestingController;
  let api: string;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoriesService);
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(AuthService).apiUrl;
  });

  it('lister appelle GET /api/categories et renvoie le tableau', () => {
    let resultat: unknown;
    service.lister().subscribe((c) => (resultat = c));

    const req = http.expectOne(`${api}/api/categories`);
    expect(req.request.method).toBe('GET');
    req.flush([{ _id: '1', nom: 'Club' }]);

    expect(resultat).toEqual([{ _id: '1', nom: 'Club' }]);
  });
});