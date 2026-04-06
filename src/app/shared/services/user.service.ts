import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environments';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginAsGuestResponse } from '../models/user.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly API_URL = environment.API_URL;
  private readonly API_KEY = environment.API_KEY;

  private readonly http = inject(HttpClient);

  loginAsGuest(): Observable<LoginAsGuestResponse> {
    return this.http.get<LoginAsGuestResponse>(`${this.API_URL}/authentication/guest_session/new`, {
      params: { api_key: this.API_KEY },
    });
  }

  postGuestRating(movieId: number, rating: number): Observable<any> {
    const sessionId = localStorage.getItem('guest_session_id');
    return this.http.post<any>(
      `${this.API_URL}/movie/${movieId}/rating`,
      { value: rating },
      {
        params: { api_key: this.API_KEY, guest_session_id: sessionId || '' },
      },
    );
  }
}
