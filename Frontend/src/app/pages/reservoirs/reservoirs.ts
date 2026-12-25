import { Component, signal } from '@angular/core';

interface Reservoir {
  name: string;
  location: string;
  capacity: string;
  current: string;
  fill: number;
  status: 'Normal' | 'Warning' | 'Critical';
}

@Component({
  selector: 'app-reservoirs',
  templateUrl: './reservoirs.html',
  styleUrl: './reservoirs.css',
})
export class Reservoirs {
  protected readonly reservoirs: Reservoir[] = [
    { name: 'Pine Valley', location: 'North Watershed', capacity: '4,200,000 m³', current: '3,528,000 m³', fill: 84, status: 'Normal' },
    { name: 'Lake Meridian', location: 'Central Basin', capacity: '3,500,000 m³', current: '2,520,000 m³', fill: 72, status: 'Normal' },
    { name: 'Westbrook', location: 'Western Foothills', capacity: '2,900,000 m³', current: '1,682,000 m³', fill: 58, status: 'Normal' },
    { name: 'Cedar Ridge', location: 'Eastern Highlands', capacity: '2,500,000 m³', current: '1,100,000 m³', fill: 44, status: 'Warning' },
    { name: 'Clearwater', location: 'South Watershed', capacity: '2,300,000 m³', current: '1,449,000 m³', fill: 63, status: 'Normal' },
    { name: 'Dry Creek', location: 'Lower Basin', capacity: '1,200,000 m³', current: '216,000 m³', fill: 18, status: 'Critical' },
  ];

  protected readonly query = signal('');
  protected readonly statusFilter = signal('All statuses');
  protected readonly modalOpen = signal(false);

  protected get filteredReservoirs(): Reservoir[] {
    const search = this.query().trim().toLowerCase();
    return this.reservoirs.filter(reservoir =>
      (!search || reservoir.name.toLowerCase().includes(search) || reservoir.location.toLowerCase().includes(search))
      && (this.statusFilter() === 'All statuses' || reservoir.status === this.statusFilter())
    );
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected updateStatus(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }
}
