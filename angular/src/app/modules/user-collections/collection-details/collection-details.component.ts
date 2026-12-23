import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { forkJoin, map, of, switchMap, take } from 'rxjs';
import { MovieDetails } from '../../../shared/models/movies.models';
import { MoviesService } from '../../../shared/services/movies.service';
import { CollectionsPageActions, collectionsFeature, selectCollectionById } from '../../../store/collections';

@Component({
  selector: 'app-collection-details',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './collection-details.component.html',
  styleUrl: './collection-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(Store);
  private readonly moviesService = inject(MoviesService);
  private readonly router = inject(Router);

  private readonly entities = this.store.selectSignal(collectionsFeature.selectEntities);

  readonly collectionId = signal<string>('');
  readonly movies = signal<MovieDetails[]>([]);
  private readonly collection = computed(() => this.entities()[this.collectionId()] ?? null);
  readonly title = computed(() => this.collection()?.title ?? '');
  readonly description = computed(() => this.collection()?.description ?? '');

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => params.get('collectionId') ?? ''),
        switchMap((id) => {
          this.collectionId.set(id);
          return this.store.select(selectCollectionById(id)).pipe(take(1));
        }),
        switchMap((collection) => {
          if (!collection || collection.movieIds.length === 0) {
            return of<MovieDetails[]>([]);
          }
          return forkJoin(collection.movieIds.map((id) => this.moviesService.getMovieDetails(id)));
        }),
      )
      .subscribe((items) => this.movies.set(items));
  }

  remove(movieId: number): void {
    const collectionId = this.collectionId();
    if (!collectionId) return;
    this.store.dispatch(
      CollectionsPageActions.movieRemoved({
        collectionId,
        movieId,
        updatedAt: new Date().toISOString(),
      }),
    );
    this.movies.update((movies) => movies.filter((m) => m.id !== movieId));
  }

  goBack(): void {
    void this.router.navigate(['/collections']);
  }
}
