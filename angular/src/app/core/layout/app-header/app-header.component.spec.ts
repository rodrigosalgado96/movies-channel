import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppHeaderComponent } from './app-header.component';

describe('AppHeaderComponent', () => {
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppHeaderComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AppHeaderComponent);
    fixture.detectChanges();
    el = fixture.nativeElement as HTMLElement;
  });

  it('offers a skip link to the main content', () => {
    expect(el.querySelector('a.skip-link')?.getAttribute('href')).toBe('#main-content');
  });

  it('links the brand to the home page', () => {
    expect(el.querySelector('a.brand')?.getAttribute('href')).toBe('/');
  });

  it('shows the primary navigation', () => {
    const links = Array.from(el.querySelectorAll('nav[aria-label="Primary"] a'));
    expect(links.map((a) => [a.textContent?.trim(), a.getAttribute('href')])).toEqual([
      ['Movies', '/'],
      ['Collections', '/collections'],
    ]);
  });
});
