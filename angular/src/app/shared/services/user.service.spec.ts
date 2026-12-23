import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environments';
import { UserService } from './user.service';

describe('UserService', () => {
  const SESSION_KEY = 'guest_session_id';
  let service: UserService;
  let http: HttpTestingController;
  let savedSession: string | null;

  beforeEach(() => {
    savedSession = localStorage.getItem(SESSION_KEY);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    if (savedSession === null) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, savedSession);
    }
  });

  it('creates a guest session', () => {
    service.loginAsGuest().subscribe();
    const req = http.expectOne(
      (r) => r.url === `${environment.API_URL}/authentication/guest_session/new`,
    );
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('posts a rating with the stored guest session', () => {
    localStorage.setItem(SESSION_KEY, 'session-123');

    service.postGuestRating(42, 7.5).subscribe();

    const req = http.expectOne((r) => r.url === `${environment.API_URL}/movie/42/rating`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ value: 7.5 });
    expect(req.request.params.get('guest_session_id')).toBe('session-123');
    req.flush({});
  });
});
