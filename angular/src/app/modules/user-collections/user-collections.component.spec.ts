import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { UserCollectionsComponent } from './user-collections.component';
import {
  collectionsAdapter,
  createCollection,
  initialCollectionsState,
} from '../../store/collections';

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
          initialState: {
            collections: collectionsAdapter.addOne(collection, initialCollectionsState),
          },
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

  it('links each collection to its page and shows the movie count', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('a.collection-link')?.getAttribute('href')).toBe(
      `/collections/${collection.id}`,
    );
    expect(el.querySelector('.collection-count')?.textContent).toContain('0 movies');
  });

  it('shows an empty message when there are no collections', async () => {
    TestBed.inject(MockStore).setState({ collections: initialCollectionsState });
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.empty')?.textContent).toContain('No collections yet');
  });
});
