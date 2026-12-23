import { Location } from '@angular/common';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CollectionsPageActions } from '../../../store/collections';
import { CreateCollectionComponent } from './create-collection.component';

describe('CreateCollectionComponent', () => {
  let fixture: ComponentFixture<CreateCollectionComponent>;
  let component: CreateCollectionComponent;
  let store: MockStore;
  let router: Router;
  let el: HTMLElement;

  function submit(): void {
    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit'));
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateCollectionComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideMockStore()],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
    spyOn(store, 'dispatch');
    spyOn(router, 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(CreateCollectionComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('does not create a collection without a title', () => {
    submit();
    expect(store.dispatch).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('rejects titles longer than 120 characters', () => {
    component.form.setValue({ title: 'x'.repeat(121), description: '' });
    submit();
    expect(store.dispatch).not.toHaveBeenCalled();
  });

  it('creates the collection and opens it', () => {
    component.form.setValue({ title: 'Favorites', description: 'Best ones' });
    submit();

    const action = (store.dispatch as jasmine.Spy).calls.mostRecent().args[0] as ReturnType<
      typeof CollectionsPageActions.created
    >;
    expect(action.type).toBe(CollectionsPageActions.created.type);
    expect(action.collection.title).toBe('Favorites');
    expect(action.collection.description).toBe('Best ones');
    expect(router.navigate).toHaveBeenCalledWith(['/collections', action.collection.id]);
  });

  it('goes back', () => {
    const location = TestBed.inject(Location);
    spyOn(location, 'back');
    el.querySelector<HTMLButtonElement>('button.back-button')?.click();
    expect(location.back).toHaveBeenCalled();
  });
});
