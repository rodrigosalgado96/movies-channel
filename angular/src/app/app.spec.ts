import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { App } from './app';
import { UserService } from './shared/services/user.service';

describe('App', () => {
  const SESSION_KEY = 'guest_session_id';
  const EXPIRATION_KEY = 'guest_session_exp';
  let userService: jasmine.SpyObj<UserService>;
  let saved: [string | null, string | null];

  function restore(key: string, value: string | null): void {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  }

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    saved = [localStorage.getItem(SESSION_KEY), localStorage.getItem(EXPIRATION_KEY)];
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(EXPIRATION_KEY);

    userService = jasmine.createSpyObj<UserService>('UserService', ['loginAsGuest']);
    userService.loginAsGuest.and.returnValue(
      of({ success: true, guest_session_id: 'new-session', expires_at: '2099-01-01 00:00:00 UTC' }),
    );

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: UserService, useValue: userService },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    restore(SESSION_KEY, saved[0]);
    restore(EXPIRATION_KEY, saved[1]);
  });

  it('renders the layout: header, main content and footer', () => {
    const el = render();
    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('main#main-content')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
  });

  it('logs in as guest and stores the session when there is none', () => {
    render();
    expect(userService.loginAsGuest).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(SESSION_KEY)).toBe('new-session');
    expect(localStorage.getItem(EXPIRATION_KEY)).toBe('2099-01-01 00:00:00 UTC');
  });

  it('keeps a valid session', () => {
    localStorage.setItem(SESSION_KEY, 'existing');
    localStorage.setItem(EXPIRATION_KEY, '2099-01-01 00:00:00 UTC');
    render();
    expect(userService.loginAsGuest).not.toHaveBeenCalled();
    expect(localStorage.getItem(SESSION_KEY)).toBe('existing');
  });

  it('renews an expired session', () => {
    localStorage.setItem(SESSION_KEY, 'old');
    localStorage.setItem(EXPIRATION_KEY, '2000-01-01 00:00:00 UTC');
    render();
    expect(userService.loginAsGuest).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(SESSION_KEY)).toBe('new-session');
  });
});
