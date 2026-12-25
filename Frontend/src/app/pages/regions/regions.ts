import { Component, signal } from '@angular/core';

interface Region {
  name: string;
  area: string;
  requirement: string;
  allocated: string;
  remaining: string;
  priority: 'High' | 'Medium' | 'Low';
}

@Component({
  selector: 'app-regions',
  templateUrl: './regions.html',
  styleUrl: './regions.css',
})
export class Regions {
  protected readonly regions: Region[] = [
    { name: 'North Valley', area: '4,800 ha', requirement: '2,400,000 m³', allocated: '2,197,000 m³', remaining: '203,000 m³', priority: 'High' },
    { name: 'Central Plains', area: '3,900 ha', requirement: '1,900,000 m³', allocated: '1,753,000 m³', remaining: '147,000 m³', priority: 'High' },
    { name: 'West Foothills', area: '2,600 ha', requirement: '1,400,000 m³', allocated: '1,306,000 m³', remaining: '94,000 m³', priority: 'Medium' },
    { name: 'East Highlands', area: '2,140 ha', requirement: '1,100,000 m³', allocated: '1,023,000 m³', remaining: '77,000 m³', priority: 'Medium' },
    { name: 'South Basin', area: '1,280 ha', requirement: '850,000 m³', allocated: '875,000 m³', remaining: '0 m³', priority: 'Low' },
  ];

  protected readonly query = signal('');
  protected readonly priorityFilter = signal('All priorities');
  protected readonly modalOpen = signal(false);

  protected get filteredRegions(): Region[] {
    const search = this.query().trim().toLowerCase();
    return this.regions.filter(region =>
      (!search || region.name.toLowerCase().includes(search))
      && (this.priorityFilter() === 'All priorities' || region.priority === this.priorityFilter())
    );
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected updatePriority(event: Event): void {
    this.priorityFilter.set((event.target as HTMLSelectElement).value);
  }
}
