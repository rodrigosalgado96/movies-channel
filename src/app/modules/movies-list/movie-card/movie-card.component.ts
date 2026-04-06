import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Movie } from '../../../shared/models/movies.models';

@Component({
  selector: 'app-movie-card',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './movie-card.component.html',
  styleUrl: './movie-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieCardComponent {
  readonly movie = input.required<Movie>();
  readonly selected = input(false);
  readonly toggle = output<number>();

  readonly posterUrl = computed(() => {
    const path = this.movie().poster_path;
    if (!path) {
      return null;
    }
    return `https://image.tmdb.org/t/p/w342${path}`;
  });
}
