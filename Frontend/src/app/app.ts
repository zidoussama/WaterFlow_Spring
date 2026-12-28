import { Component, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Appbar } from './component/appbar/appbar';
import { Sidebar } from './component/sidebar/sidebar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Appbar, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('my-angular-app');
  protected readonly isLoginPage = signal(false);

  constructor(router: Router) {
    this.updateLayout(router.url);
    router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.updateLayout(event.urlAfterRedirects));
  }

  private updateLayout(url: string): void {
    this.isLoginPage.set(url.split('?')[0] === '/login');
  }
}
