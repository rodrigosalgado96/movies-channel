import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Movie } from '../../../shared/models/movies.models';
import { MovieCardComponent } from './movie-card.component';

describe('MovieCardComponent', () => {
  const movie = { id: 7, title: 'Dune', poster_path: '/dune.jpg', vote_average: 7.36 } as Movie;
  let fixture: ComponentFixture<MovieCardComponent>;
  let el: HTMLElement;

  function render(value: Movie, selected = false): void {
    fixture.componentRef.setInput('movie', value);
    fixture.componentRef.setInput('selected', selected);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieCardComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(MovieCardComponent);
    el = fixture.nativeElement as HTMLElement;
  });

  it('shows title, rating and a link to the details', () => {
    render(movie);
    expect(el.querySelector('.title')?.textContent).toContain('Dune');
    expect(el.querySelector('.rating')?.textContent?.trim()).toBe('7.4');
    expect(el.querySelector('a.card')?.getAttribute('href')).toBe('/7');
  });

  it('builds the TMDB poster URL', () => {
    render(movie);
    expect(el.querySelector('img')?.getAttribute('src')).toBe(
      'https://image.tmdb.org/t/p/w342/dune.jpg',
    );
  });

  it('shows a fallback when there is no poster', () => {
    render({ ...movie, poster_path: null });
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('.poster-fallback')).not.toBeNull();
  });

  it('emits the movie id when the select button is clicked', () => {
    render(movie);
    const emitted: number[] = [];
    fixture.componentInstance.toggle.subscribe((id) => emitted.push(id));

    el.querySelector<HTMLButtonElement>('button.select-indicator')?.click();

    expect(emitted).toEqual([7]);
  });

  it('reflects the selected state', () => {
    render(movie, true);
    expect(el.querySelector('button.select-indicator')?.classList).toContain('selected');
    expect(el.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked).toBeTrue();
  });
});
