import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { UserService } from './shared/services/user.service';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

describe('App', () => {
  const userServiceMock = jasmine.createSpyObj('UserService', ['loginAsGuest']);

  userServiceMock.loginAsGuest.and.returnValue(
    of({
      success: true,
      guest_session_id: 'edf8f83c25f104524c6ac06bf3b2aaf1',
      expires_at: '2099-01-01 00:00:00 UTC',
    }),
  );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideRouter([]),
        { provide: UserService, useValue: userServiceMock },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
