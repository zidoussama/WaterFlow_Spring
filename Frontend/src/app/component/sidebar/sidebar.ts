import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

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
}
