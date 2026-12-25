import { Component, signal } from '@angular/core';

interface Measurement {
  reservoir: string;
  date: string;
  volume: string;
  level: number;
}

@Component({
  selector: 'app-water-measurements',
  templateUrl: './water-measurements.html',
  styleUrl: './water-measurements.css',
})
export class WaterMeasurements {
  protected readonly measurements: Measurement[] = [
    { reservoir: 'Dry Creek', date: 'Dec 25, 2026', volume: '216,000 m³', level: 18 },
    { reservoir: 'Clearwater', date: 'Dec 25, 2026', volume: '1,449,000 m³', level: 63 },
    { reservoir: 'Cedar Ridge', date: 'Dec 25, 2026', volume: '1,100,000 m³', level: 44 },
    { reservoir: 'Westbrook', date: 'Dec 25, 2026', volume: '1,682,000 m³', level: 58 },
    { reservoir: 'Lake Meridian', date: 'Dec 25, 2026', volume: '2,520,000 m³', level: 72 },
    { reservoir: 'Pine Valley', date: 'Dec 25, 2026', volume: '3,528,000 m³', level: 84 },
    { reservoir: 'Dry Creek', date: 'Dec 21, 2026', volume: '226,800 m³', level: 19 },
    { reservoir: 'Clearwater', date: 'Dec 21, 2026', volume: '1,477,980 m³', level: 64 },
    { reservoir: 'Cedar Ridge', date: 'Dec 21, 2026', volume: '1,122,000 m³', level: 45 },
    { reservoir: 'Westbrook', date: 'Dec 21, 2026', volume: '1,715,640 m³', level: 59 },
    { reservoir: 'Lake Meridian', date: 'Dec 21, 2026', volume: '2,570,400 m³', level: 73 },
    { reservoir: 'Pine Valley', date: 'Dec 21, 2026', volume: '3,598,560 m³', level: 86 },
    { reservoir: 'Dry Creek', date: 'Dec 17, 2026', volume: '232,416 m³', level: 19 },
    { reservoir: 'Clearwater', date: 'Dec 17, 2026', volume: '1,506,060 m³', level: 65 },
    { reservoir: 'Cedar Ridge', date: 'Dec 17, 2026', volume: '1,150,000 m³', level: 46 },
    { reservoir: 'Westbrook', date: 'Dec 17, 2026', volume: '1,748,900 m³', level: 60 },
    { reservoir: 'Lake Meridian', date: 'Dec 17, 2026', volume: '2,625,000 m³', level: 75 },
    { reservoir: 'Pine Valley', date: 'Dec 17, 2026', volume: '3,654,000 m³', level: 87 },
    { reservoir: 'Clearwater', date: 'Dec 13, 2026', volume: '1,519,000 m³', level: 66 },
    { reservoir: 'Pine Valley', date: 'Dec 13, 2026', volume: '3,696,000 m³', level: 88 },
  ];

  protected readonly query = signal('');
  protected readonly reservoirFilter = signal('All reservoirs');
  protected readonly page = signal(1);
  protected readonly pageSize = 10;
  protected readonly modalOpen = signal(false);

  protected get reservoirNames(): string[] {
    return ['All reservoirs', ...Array.from(new Set(this.measurements.map(item => item.reservoir)))];
  }

  protected get filteredMeasurements(): Measurement[] {
    const search = this.query().trim().toLowerCase();
    return this.measurements.filter(item =>
      (!search || item.reservoir.toLowerCase().includes(search) || item.date.toLowerCase().includes(search))
      && (this.reservoirFilter() === 'All reservoirs' || item.reservoir === this.reservoirFilter())
    );
  }

  protected get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredMeasurements.length / this.pageSize));
  }

  protected get pagedMeasurements(): Measurement[] {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredMeasurements.slice(start, start + this.pageSize);
  }

  protected get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  protected get visibleRange(): string {
    const total = this.filteredMeasurements.length;
    if (!total) return '0 records';
    const start = (this.page() - 1) * this.pageSize + 1;
    const end = Math.min(this.page() * this.pageSize, total);
    return `${start}-${end} of ${total}`;
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateReservoir(event: Event): void {
    this.reservoirFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) this.page.set(page);
  }
}
