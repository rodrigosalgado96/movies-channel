import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppFooterComponent } from './app-footer.component';

describe('AppFooterComponent', () => {
  it('renders the copyright inside a contentinfo landmark', async () => {
    await TestBed.configureTestingModule({
      imports: [AppFooterComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(AppFooterComponent);
    fixture.detectChanges();

    const footer = (fixture.nativeElement as HTMLElement).querySelector(
      'footer[role="contentinfo"]',
    );
    expect(footer?.textContent).toContain('Movies Channel');
  });
});
