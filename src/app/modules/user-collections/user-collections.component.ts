import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CollectionsService } from '../../shared/services/collections.service';
import { UserCollection } from '../../shared/models/user.models';

@Component({
  selector: 'app-user-collections',
  imports: [RouterLink],
  templateUrl: './user-collections.component.html',
  styleUrl: './user-collections.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserCollectionsComponent implements OnInit {
  private readonly collectionsService = inject(CollectionsService);
  readonly collections = signal<UserCollection[]>([]);

  ngOnInit(): void {
    this.collections.set(this.collectionsService.list());
  }
}
