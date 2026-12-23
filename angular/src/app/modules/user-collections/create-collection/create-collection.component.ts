import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CollectionsPageActions, createCollection } from '../../../store/collections';

@Component({
  selector: 'app-create-collection',
  imports: [ReactiveFormsModule],
  templateUrl: './create-collection.component.html',
  styleUrl: './create-collection.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCollectionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.maxLength(500)]],
  });

  submit(event: Event): void {
    event.preventDefault();
    if (this.form.invalid) return;
    const { title, description } = this.form.getRawValue();
    const collection = createCollection(title, description);
    this.store.dispatch(CollectionsPageActions.created({ collection }));
    void this.router.navigate(['/collections', collection.id]);
  }

  goBack(): void {
    this.location.back();
  }
}
