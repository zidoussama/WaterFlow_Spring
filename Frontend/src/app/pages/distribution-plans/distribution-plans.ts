import { Component, signal } from '@angular/core';

interface DistributionPlan {
  id: string;
  region: string;
  reservoir: string;
  volume: string;
  date: string;
  status: 'Completed' | 'Approved' | 'Scheduled' | 'Restricted' | 'Rejected';
}

@Component({
  selector: 'app-distribution-plans',
  templateUrl: './distribution-plans.html',
  styleUrl: './distribution-plans.css',
})
export class DistributionPlans {
  protected readonly plans: DistributionPlan[] = [
    { id: 'DP-101', region: 'North Valley', reservoir: 'Pine Valley', volume: '1,800,000 m³', date: 'Dec 24, 2026', status: 'Completed' },
    { id: 'DP-102', region: 'Central Plains', reservoir: 'Lake Meridian', volume: '1,380,000 m³', date: 'Dec 25, 2026', status: 'Approved' },
    { id: 'DP-103', region: 'West Foothills', reservoir: 'Westbrook', volume: '960,000 m³', date: 'Dec 26, 2026', status: 'Completed' },
    { id: 'DP-104', region: 'East Highlands', reservoir: 'Cedar Ridge', volume: '660,000 m³', date: 'Dec 27, 2026', status: 'Scheduled' },
    { id: 'DP-105', region: 'South Basin', reservoir: 'Clearwater', volume: '500,000 m³', date: 'Dec 28, 2026', status: 'Scheduled' },
    { id: 'DP-100', region: 'South Basin', reservoir: 'Dry Creek', volume: '120,000 m³', date: 'Dec 28, 2026', status: 'Restricted' },
    { id: 'DP-99', region: 'East Highlands', reservoir: 'Cedar Ridge', volume: '280,000 m³', date: 'Dec 21, 2026', status: 'Rejected' },
    { id: 'DP-98', region: 'North Valley', reservoir: 'Pine Valley', volume: '520,000 m³', date: 'Dec 22, 2026', status: 'Completed' },
    { id: 'DP-97', region: 'West Foothills', reservoir: 'Westbrook', volume: '440,000 m³', date: 'Dec 20, 2026', status: 'Completed' },
    { id: 'DP-96', region: 'Central Plains', reservoir: 'Lake Meridian', volume: '390,000 m³', date: 'Dec 19, 2026', status: 'Completed' },
    { id: 'DP-95', region: 'South Basin', reservoir: 'Clearwater', volume: '350,000 m³', date: 'Dec 18, 2026', status: 'Rejected' },
    { id: 'DP-94', region: 'East Highlands', reservoir: 'Cedar Ridge', volume: '310,000 m³', date: 'Dec 17, 2026', status: 'Restricted' },
    { id: 'DP-93', region: 'North Valley', reservoir: 'Pine Valley', volume: '290,000 m³', date: 'Dec 16, 2026', status: 'Completed' },
    { id: 'DP-92', region: 'Central Plains', reservoir: 'Lake Meridian', volume: '275,000 m³', date: 'Dec 15, 2026', status: 'Approved' },
    { id: 'DP-91', region: 'West Foothills', reservoir: 'Westbrook', volume: '260,000 m³', date: 'Dec 14, 2026', status: 'Scheduled' },
    { id: 'DP-90', region: 'South Basin', reservoir: 'Dry Creek', volume: '150,000 m³', date: 'Dec 13, 2026', status: 'Restricted' },
    { id: 'DP-89', region: 'East Highlands', reservoir: 'Cedar Ridge', volume: '220,000 m³', date: 'Dec 12, 2026', status: 'Completed' },
    { id: 'DP-88', region: 'North Valley', reservoir: 'Pine Valley', volume: '210,000 m³', date: 'Dec 11, 2026', status: 'Completed' },
    { id: 'DP-87', region: 'Central Plains', reservoir: 'Lake Meridian', volume: '200,000 m³', date: 'Dec 10, 2026', status: 'Rejected' },
  ];

  protected readonly query = signal('');
  protected readonly statusFilter = signal('All statuses');
  protected readonly modalOpen = signal(false);
  protected readonly page = signal(1);
  protected readonly pageSize = 10;

  protected get filteredPlans(): DistributionPlan[] {
    const search = this.query().trim().toLowerCase();
    return this.plans.filter(plan =>
      (!search || plan.id.toLowerCase().includes(search) || plan.region.toLowerCase().includes(search) || plan.reservoir.toLowerCase().includes(search))
      && (this.statusFilter() === 'All statuses' || plan.status === this.statusFilter())
    );
  }

  protected get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredPlans.length / this.pageSize));
  }

  protected get pagedPlans(): DistributionPlan[] {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredPlans.slice(start, start + this.pageSize);
  }

  protected get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  protected get visibleRange(): string {
    const total = this.filteredPlans.length;
    if (!total) return '0 records';
    const start = (this.page() - 1) * this.pageSize + 1;
    const end = Math.min(this.page() * this.pageSize, total);
    return `${start}-${end} of ${total}`;
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatus(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) this.page.set(page);
  }

  protected canManage(status: DistributionPlan['status']): boolean {
    return status === 'Approved' || status === 'Scheduled';
  }
}
