import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { APP_ROLES } from '../../core/models/app-role';
import { AuthService } from '../../core/services/auth.service';
import { hasRole } from '../../core/services/auth-tokens';

interface NavItem {
  label: string;
  icon: string;
  route?: string;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly isAdmin = hasRole(APP_ROLES.ADMIN);

  protected readonly workspaceItems: NavItem[] = [
    { label: 'Dashboard', icon: 'grid', route: '/dashboard' },
    { label: 'Reservoirs', icon: 'reservoir', route: '/reservoirs' },
    { label: 'Water Measurements', icon: 'chart', route: '/water-measurements' },
    { label: 'Regions', icon: 'map', route: '/regions' },
    { label: 'Distribution Plans', icon: 'document', route: '/distribution-plans' },
    { label: 'Allocation Management', icon: 'allocation', route: '/allocation-management' },
  ];

  protected readonly administrationItems: NavItem[] = [
    { label: 'Notifications', icon: 'bell', badge: 3, route: '/notifications' },
    { label: 'System Monitoring', icon: 'pulse' },
    { label: 'Settings', icon: 'settings' },
  ];

  protected async logout(): Promise<void> {
    try {
      await this.authService.logout();
    } catch (error: unknown) {
      console.error('Could not revoke the server session during logout.', error);
    } finally {
      await this.router.navigateByUrl('/login');
    }
  }
}
