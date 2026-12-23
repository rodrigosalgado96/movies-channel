import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { CollectionsPageActions, collectionsFeature } from '../../store/collections';
import { MoviesPageActions, moviesFeature } from '../../store/movies';
import { MovieCardComponent } from './movie-card/movie-card.component';

@Component({
  selector: 'app-movies-list',
  imports: [MovieCardComponent, RouterOutlet],
  templateUrl: './movies-list.component.html',
  styleUrl: './movies-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MoviesListComponent {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly movies = this.store.selectSignal(moviesFeature.selectMovies);
  readonly currentPage = this.store.selectSignal(moviesFeature.selectPage);
  readonly totalPages = this.store.selectSignal(moviesFeature.selectTotalPages);
  readonly moviesFilter = this.store.selectSignal(moviesFeature.selectFilter);
  readonly selectedCount = this.store.selectSignal(moviesFeature.selectSelectedCount);
  private readonly selectedIdSet = this.store.selectSignal(moviesFeature.selectSelectedIdSet);
  private readonly selectedIds = this.store.selectSignal(moviesFeature.selectSelectedIds);
  readonly collections = this.store.selectSignal(collectionsFeature.selectAll);

  readonly showCollectionsDialog = signal(false);
  readonly selectedCollectionId = signal<string | null>(null);

  isSelected(id: number): boolean {
    return this.selectedIdSet().has(id);
  }

  onToggleMovie(id: number): void {
    this.store.dispatch(MoviesPageActions.toggleSelection({ id }));
  }

  openCollectionsDialog(): void {
    this.showCollectionsDialog.set(true);
  }

  closeCollectionsDialog(): void {
    this.showCollectionsDialog.set(false);
    this.selectedCollectionId.set(null);
  }

  confirmAddToCollection(): void {
    const collectionId = this.selectedCollectionId();
    const movieIds = this.selectedIds();
    if (!collectionId || movieIds.length === 0) return;
    this.store.dispatch(
      CollectionsPageActions.moviesAdded({
        collectionId,
        movieIds,
        updatedAt: new Date().toISOString(),
      }),
    );
    this.store.dispatch(MoviesPageActions.clearSelection());
    this.closeCollectionsDialog();
  }

  goToCreateCollection(): void {
    this.closeCollectionsDialog();
    void this.router.navigate(['/collections/create']);
  }

  onFilterInput(event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    const filter = value.replace(/[^a-z0-9]/gi, '');
    this.store.dispatch(MoviesPageActions.filterChanged({ filter }));
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.store.dispatch(MoviesPageActions.pageChanged({ page }));
    }
  }
}
