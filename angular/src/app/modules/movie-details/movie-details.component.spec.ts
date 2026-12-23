import { Location } from '@angular/common';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { MovieDetails } from '../../shared/models/movies.models';
import { UserService } from '../../shared/services/user.service';
import { MovieDetailsComponent } from './movie-details.component';

describe('MovieDetailsComponent', () => {
  const movie: MovieDetails = {
    id: 42,
    title: 'Dune',
    overview: 'Desert planet.',
    poster_path: '/dune.jpg',
    budget: 165000000,
    release_date: '2021-09-15',
    revenue: 400000000,
    vote_average: 7.8,
    vote_count: 1000,
    spoken_languages: [
      { english_name: 'English', iso_639_1: 'en', name: 'English' },
      { english_name: 'Mandarin', iso_639_1: 'zh', name: '普通话' },
    ],
  };

  let data$: BehaviorSubject<Record<string, unknown>>;
  let fixture: ComponentFixture<MovieDetailsComponent>;
  let component: MovieDetailsComponent;
  let userService: jasmine.SpyObj<UserService>;
  let location: jasmine.SpyObj<Location>;
  let el: HTMLElement;

  function render(value: MovieDetails | null): void {
    data$.next({ movie: value });
    fixture.detectChanges();
  }

  beforeEach(async () => {
    data$ = new BehaviorSubject<Record<string, unknown>>({ movie: movie });
    userService = jasmine.createSpyObj<UserService>('UserService', ['postGuestRating']);
    userService.postGuestRating.and.returnValue(of({}));
    location = jasmine.createSpyObj<Location>('Location', ['back']);

    await TestBed.configureTestingModule({
      imports: [MovieDetailsComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: ActivatedRoute, useValue: { data: data$ } },
        { provide: UserService, useValue: userService },
        { provide: Location, useValue: location },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieDetailsComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('shows the resolved movie', () => {
    expect(el.querySelector('.title')?.textContent).toContain('Dune');
    expect(el.querySelector('img')?.getAttribute('src')).toBe(
      'https://image.tmdb.org/t/p/w500/dune.jpg',
    );
    expect(component.spokenLanguagesText()).toBe('English, Mandarin');
    expect(component.releaseDateText()).toBe('2021-09-15');
  });

  it('shows dashes when release date or languages are missing', () => {
    render({ ...movie, release_date: '  ', spoken_languages: [] });
    expect(component.releaseDateText()).toBe('—');
    expect(component.spokenLanguagesText()).toBe('—');
  });

  it('shows an error when the movie could not be loaded', () => {
    render(null);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'Failed to load movie details',
    );
  });

  it('submits a valid rating and thanks the user', () => {
    component.ratingControl.setValue(8.5);
    el.querySelector<HTMLFormElement>('form.rating-form')?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(userService.postGuestRating).toHaveBeenCalledWith(42, 8.5);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('8.5');
  });

  it('does not submit a rating out of range', () => {
    component.ratingControl.setValue(11);
    component.submitRating(new Event('submit'));
    expect(userService.postGuestRating).not.toHaveBeenCalled();
  });

  it('closes with the close button and with Escape', () => {
    el.querySelector<HTMLButtonElement>('button.icon-button')?.click();
    el.querySelector('.overlay')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(location.back).toHaveBeenCalledTimes(2);
  });

  it('does not close when clicking inside the dialog', () => {
    el.querySelector<HTMLElement>('section.dialog')?.click();
    expect(location.back).not.toHaveBeenCalled();
  });
});
