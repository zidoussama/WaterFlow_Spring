import { Component } from '@angular/core';

interface NavItem {
  label: string;
  icon: string;
  active?: boolean;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  protected readonly workspaceItems: NavItem[] = [
    { label: 'Dashboard', icon: 'grid', active: true },
    { label: 'Reservoirs', icon: 'reservoir' },
    { label: 'Water Measurements', icon: 'chart' },
    { label: 'Regions', icon: 'map' },
    { label: 'Distribution Plans', icon: 'document' },
    { label: 'Allocation Management', icon: 'allocation' },
  ];

  protected readonly administrationItems: NavItem[] = [
    { label: 'Notifications', icon: 'bell', badge: 3 },
    { label: 'System Monitoring', icon: 'pulse' },
    { label: 'Settings', icon: 'settings' },
  ];
}
