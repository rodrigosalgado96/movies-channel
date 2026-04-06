import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { MovieDetails } from '../../../shared/models/movies.models';
import { CollectionsService } from '../../../shared/services/collections.service';
import { MoviesService } from '../../../shared/services/movies.service';

@Component({
  selector: 'app-collection-details',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './collection-details.component.html',
  styleUrl: './collection-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionDetailsComponent implements OnInit {
  readonly title = signal<string>('');
  readonly description = signal<string>('');
  readonly movies = signal<MovieDetails[]>([]);
  readonly collectionId = signal<string>('');

  private readonly route = inject(ActivatedRoute);
  private readonly collections = inject(CollectionsService);
  private readonly moviesService = inject(MoviesService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => params.get('collectionId') ?? ''),
        switchMap((id) => {
          this.collectionId.set(id);
          const c = this.collections.get(id);
          if (!c || c.movieIds.length === 0) {
            this.title.set(c?.title ?? '');
            this.description.set(c?.description ?? '');
            return of<MovieDetails[]>([]);
          }
          this.title.set(c.title);
          this.description.set(c.description);
          const calls = c.movieIds.map((mid) => this.moviesService.getMovieDetails(mid));
          return forkJoin(calls);
        }),
      )
      .subscribe((items) => this.movies.set(items ?? []));
  }

  remove(movieId: number): void {
    const id = this.collectionId();
    if (!id) return;
    this.collections.removeMovie(id, movieId);
    this.movies.set(this.movies().filter((m) => m.id !== movieId));
  }

  goBack(): void {
    this.router.navigate(['/collections']);
  }
}
