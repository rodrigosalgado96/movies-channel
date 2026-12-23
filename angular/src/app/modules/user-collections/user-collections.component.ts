import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { collectionsFeature } from '../../store/collections';

@Component({
  selector: 'app-user-collections',
  imports: [RouterLink],
  templateUrl: './user-collections.component.html',
  styleUrl: './user-collections.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserCollectionsComponent {
  private readonly store = inject(Store);
  readonly collections = this.store.selectSignal(collectionsFeature.selectAll);
}
