import { Component, signal } from '@angular/core';

interface NotificationItem {
  title: string;
  detail: string;
  category: 'Critical' | 'Warning' | 'Information' | 'Success';
  date: string;
  unread: boolean;
  icon: 'alert' | 'drop' | 'check';
}

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.html',
  styleUrl: './notifications.css',
})
export class Notifications {
  protected readonly notifications = signal<NotificationItem[]>([
    { title: 'Critical water level at Dry Creek', detail: 'Water level dropped below the 25% threshold.', category: 'Critical', date: 'Today', unread: true, icon: 'alert' },
    { title: 'New water measurement recorded', detail: 'Pine Valley Reservoir · 3,528,000 m³', category: 'Information', date: 'Today', unread: true, icon: 'drop' },
    { title: 'Distribution plan approved', detail: 'Central Plains · 1,380,000 m³ allocated', category: 'Success', date: 'Yesterday', unread: true, icon: 'check' },
    { title: 'Cedar Ridge level decreased', detail: 'Current water level is 44% of capacity.', category: 'Warning', date: 'Dec 23, 2026', unread: false, icon: 'alert' },
    { title: 'Distribution plan rejected', detail: 'A prior South Basin request exceeded the available quota.', category: 'Warning', date: 'Dec 21, 2026', unread: false, icon: 'alert' },
    { title: 'Water allocation restricted', detail: 'New requests from Dry Creek are on hold.', category: 'Critical', date: 'Dec 20, 2026', unread: false, icon: 'alert' },
  ]);

  protected readonly activeFilter = signal('All notifications');

  protected get filteredNotifications(): NotificationItem[] {
    const filter = this.activeFilter();
    if (filter === 'All notifications') return this.notifications();
    if (filter === 'Unread') return this.notifications().filter(item => item.unread);
    return this.notifications().filter(item => item.category === filter);
  }

  protected setFilter(filter: string): void {
    this.activeFilter.set(filter);
  }

  protected markAllRead(): void {
    this.notifications.update(items => items.map(item => ({ ...item, unread: false })));
  }

  protected toggleRead(notification: NotificationItem): void {
    this.notifications.update(items =>
      items.map(item => item === notification ? { ...item, unread: !item.unread } : item)
    );
  }
}
