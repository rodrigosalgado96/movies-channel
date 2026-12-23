import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';

import { UserCollectionsComponent } from './user-collections.component';
import { collectionsAdapter, createCollection, initialCollectionsState } from '../../store/collections';

describe('UserCollectionsComponent', () => {
  let fixture: ComponentFixture<UserCollectionsComponent>;
  const collection = createCollection('Favorites', 'Best ones');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserCollectionsComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideMockStore({
          initialState: { collections: collectionsAdapter.addOne(collection, initialCollectionsState) },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserCollectionsComponent);
    await fixture.whenStable();
  });

  it('renders collections from the store', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.collection-title')?.textContent).toContain('Favorites');
  });
});
