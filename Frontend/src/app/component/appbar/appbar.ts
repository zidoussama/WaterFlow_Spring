import { Component, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { getCurrentUserProfile } from '../../core/services/auth-tokens';

@Component({
  selector: 'app-appbar',
  templateUrl: './appbar.html',
  styleUrl: './appbar.css',
})
export class Appbar {
  protected readonly currentSection = signal('Dashboard');
  protected readonly profile = getCurrentUserProfile();

  constructor(private readonly router: Router) {
    this.updateSection(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.updateSection(event.urlAfterRedirects));
  }

  private updateSection(url: string): void {
    const section = url.split('/').filter(Boolean)[0] ?? 'dashboard';
    const labels: Record<string, string> = {
      dashboard: 'Dashboard',
      reservoirs: 'Reservoirs',
      'water-measurements': 'Water Measurements',
      regions: 'Regions',
      'distribution-plans': 'Distribution Plans',
      'allocation-management': 'Allocation Management',
      notifications: 'Notifications',
    };
    this.currentSection.set(labels[section] ?? 'Dashboard');
  }
}
