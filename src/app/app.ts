import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppFooterComponent } from './core/layout/app-footer/app-footer.component';
import { AppHeaderComponent } from './core/layout/app-header/app-header.component';
import { UserService } from './shared/services/user.service';

@Component({
  selector: 'app-root',
  imports: [AppHeaderComponent, RouterOutlet, AppFooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit {
  protected readonly title = signal('movies-channel');

  private readonly userService = inject(UserService);

  ngOnInit(): void {
    if (typeof localStorage !== 'undefined') {
      const key = 'guest_session_id';
      const expirationKey = 'guest_session_exp';

      const sessionId = localStorage.getItem(key);
      const expiration = localStorage.getItem(expirationKey);

      if (!sessionId || !expiration || this.isExpired(expiration)) {
        this.userService.loginAsGuest().subscribe((res) => {
          const { guest_session_id, expires_at } = res;
          localStorage.setItem(key, guest_session_id);
          localStorage.setItem(expirationKey, expires_at);
        });
      }
    }
  }

  private isExpired(expiration: string): boolean {
    const expirationDate = new Date(expiration);
    return expirationDate < new Date();
  }
}
