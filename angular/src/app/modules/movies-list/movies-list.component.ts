import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
  computed,
  effect,
} from '@angular/core';
import { GetAllMoviesResponse, Movie } from '../../shared/models/movies.models';
import { CommonModule } from '@angular/common';
import { MovieCardComponent } from './movie-card/movie-card.component';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MoviesService } from '../../shared/services/movies.service';
import { CollectionsService } from '../../shared/services/collections.service';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-movies-list',
  imports: [CommonModule, MovieCardComponent, RouterOutlet],
  templateUrl: './movies-list.component.html',
  styleUrl: './movies-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MoviesListComponent implements OnInit {
  readonly movies = signal<Movie[]>([]);

  readonly currentPage = signal<number>(1);
  readonly totalPages = signal<number>(1);

  readonly moviesFilter = signal<string>('');
  readonly debouncedFilter = signal<string>('');
  private debounceHandle: any;
  private initialized = false;

  readonly selectedIds = signal<Set<number>>(new Set<number>());
  readonly selectedCount = computed(() => this.selectedIds().size);
  readonly showCollectionsDialog = signal(false);
  readonly selectedCollectionId = signal<string | null>(null);

  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly moviesService = inject(MoviesService);
  private readonly collectionsService = inject(CollectionsService);
  private readonly router = inject(Router);

  constructor() {
    this.setupEffects();
  }

  ngOnInit(): void {
    this.getResolverMovies();
  }

  private getResolverMovies() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const resolved = data['movies'] as GetAllMoviesResponse | null | undefined;
      if (resolved) {
        this.handleResponse(resolved);
      }
      this.initialized = true;
    });
  }

  isSelected(id: number): boolean {
    return this.selectedIds().has(id);
  }

  onToggleMovie(id: number): void {
    this.selectedIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  openCollectionsDialog(): void {
    this.showCollectionsDialog.set(true);
  }

  closeCollectionsDialog(): void {
    this.showCollectionsDialog.set(false);
    this.selectedCollectionId.set(null);
  }

  confirmAddToCollection(): void {
    const cid = this.selectedCollectionId();
    if (!cid || this.selectedIds().size === 0) return;
    const ids = Array.from(this.selectedIds());
    this.collectionsService.addMovies(cid, ids);
    this.selectedIds.set(new Set());
    this.closeCollectionsDialog();
  }

  goToCreateCollection(): void {
    this.closeCollectionsDialog();
    void this.router.navigate(['/collections/create']);
  }

  collections() {
    return this.collectionsService.collections();
  }
  
  private setupEffects(): void {
    effect(() => {
      const value = this.moviesFilter().trim();
      if (value === this.debouncedFilter() || (value.length > 0 && value.length < 3)) {
        return;
      }
      if (this.currentPage() !== 1) {
        this.currentPage.set(1);
      }

      if (this.debounceHandle) {
        clearTimeout(this.debounceHandle);
      }
      this.debounceHandle = setTimeout(() => {
        this.debouncedFilter.set(value);
      }, 300);
    });

    effect((onCleanup) => {
      if (!this.initialized) {
        return;
      }
      const filter = this.debouncedFilter();
      const page = this.currentPage();
      const source =
        !filter || filter.length < 3
          ? this.getPopularMovies(page)
          : this.moviesService.getFiltered(filter, page);
      const sub = source.subscribe((res) => this.handleResponse(res));
      onCleanup(() => sub.unsubscribe());
    });
  }

  private handleResponse(res: GetAllMoviesResponse): void {
    this.movies.set(res.results ?? []);
    const page = res.page ?? 1;
    if (page !== this.currentPage()) {
      this.currentPage.set(page);
    }
    this.totalPages.set(res.total_pages ?? 1);
  }

  private getPopularMovies(page: number): Observable<GetAllMoviesResponse> {
    const key = 'movies:popular:page:1';
    try {
      if (typeof localStorage !== 'undefined' && page === 1) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw) as GetAllMoviesResponse;
          if (parsed && Array.isArray(parsed.results)) {
            return of(parsed);
          }
        }
      }
    } catch {}
    return this.moviesService.getPopular(page);
  }

  onFilterInput(event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    const sanitized = value.replace(/[^a-z0-9]/gi, '');
    this.moviesFilter.set(sanitized);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }
}
