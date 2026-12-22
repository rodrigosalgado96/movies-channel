import { CurrencyPipe, DecimalPipe, Location } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieDetails } from '../../shared/models/movies.models';
import { UserService } from '../../shared/services/user.service';

@Component({
  selector: 'app-movie-details',
  imports: [CurrencyPipe, DecimalPipe, ReactiveFormsModule],
  templateUrl: './movie-details.component.html',
  styleUrl: './movie-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieDetailsComponent implements OnInit {
  readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  readonly movie = signal<MovieDetails | null>(null);
  readonly loadError = signal<string | null>(null);

  readonly posterUrl = computed(() => {
    const path = this.movie()?.poster_path;
    if (!path) {
      return null;
    }
    return `https://image.tmdb.org/t/p/w500${path}`;
  });

  readonly spokenLanguagesText = computed(() => {
    const languages = this.movie()?.spoken_languages ?? [];
    if (languages.length === 0) {
      return '—';
    }
    return languages.map((l) => l.english_name).join(', ');
  });

  readonly releaseDateText = computed(() => {
    const releaseDate = this.movie()?.release_date?.trim();
    return releaseDate ? releaseDate : '—';
  });

  readonly ratingControl = new FormControl<number>(5, {
    nonNullable: true,
    validators: [Validators.min(0), Validators.max(10)],
  });

  readonly submittedRating = signal<number | null>(null);

  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly userService = inject(UserService);
  private readonly location = inject(Location);

  ngOnInit(): void {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const resolved = (data['movie'] as MovieDetails | null | undefined) ?? null;
      this.movie.set(resolved);
      this.loadError.set(resolved ? null : 'Failed to load movie details.');
    });
  }

  close(): void {
    this.location.back();
  }

  submitRating(event: Event): void {
    event.preventDefault();
    const value = this.ratingControl.value;
    if (!this.ratingControl.valid || !this.movie()?.id) {
      return;
    }
    this.submittedRating.set(value);
    this.userService.postGuestRating(this.movie()?.id as number, value).subscribe();
  }
}
