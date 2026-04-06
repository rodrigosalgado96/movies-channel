import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GetAllMoviesResponse, MovieDetails } from '../models/movies.models';
import { environment } from '../../environments/environments';

@Injectable({ providedIn: 'root' })
export class MoviesService {
  private readonly API_URL = environment.API_URL;
  private readonly API_KEY = environment.API_KEY;

  private readonly http = inject(HttpClient);

  getFiltered(filter: string, page = 1): Observable<GetAllMoviesResponse> {
    return this.http.get<GetAllMoviesResponse>(`${this.API_URL}/search/movie?`, {  params: { api_key: this.API_KEY, include_adult: false, query: filter,page: page }, });
  }

  getPopular(page = 1): Observable<GetAllMoviesResponse> {
    return this.http.get<GetAllMoviesResponse>(`${this.API_URL}/movie/popular`, {
      params: { api_key: this.API_KEY, language: 'en-US', page },
    });
  }

  getMovieDetails(movieId: number): Observable<MovieDetails> {
    return this.http.get<MovieDetails>(`${this.API_URL}/movie/${movieId}`, {
      params: { api_key: this.API_KEY, language: 'en-US' },
    });
  }
}
