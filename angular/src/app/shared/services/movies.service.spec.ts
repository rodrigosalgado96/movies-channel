import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environments';
import { MoviesService } from './movies.service';

describe('MoviesService', () => {
  let service: MoviesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(MoviesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests a page of popular movies', () => {
    service.getPopular(2).subscribe();
    const req = http.expectOne((r) => r.url === `${environment.API_URL}/movie/popular`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.has('api_key')).toBeTrue();
    req.flush({});
  });

  it('searches movies without adult content', () => {
    service.getFiltered('matrix', 3).subscribe();
    const req = http.expectOne((r) => r.url.startsWith(`${environment.API_URL}/search/movie`));
    expect(req.request.params.get('query')).toBe('matrix');
    expect(req.request.params.get('page')).toBe('3');
    expect(req.request.params.get('include_adult')).toBe('false');
    req.flush({});
  });

  it('requests the details of one movie', () => {
    service.getMovieDetails(42).subscribe();
    const req = http.expectOne((r) => r.url === `${environment.API_URL}/movie/42`);
    expect(req.request.method).toBe('GET');
    req.flush({});
  });
});
