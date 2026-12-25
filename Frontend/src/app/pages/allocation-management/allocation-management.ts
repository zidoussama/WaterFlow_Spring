import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-allocation-management',
  templateUrl: './allocation-management.html',
  styleUrl: './allocation-management.css',
})
export class AllocationManagement {
  protected readonly regions = ['North Valley', 'Central Plains', 'West Foothills', 'East Highlands', 'South Basin'];
  protected readonly reservoirs = ['Pine Valley', 'Lake Meridian', 'Westbrook', 'Cedar Ridge', 'Clearwater', 'Dry Creek'];
  protected readonly region = signal('');
  protected readonly reservoir = signal('');
  protected readonly volume = signal('');
  protected readonly date = signal('2026-12-26');
  protected readonly allocated = signal(7.15);
  protected readonly notice = signal('');

  protected createPlan(): void {
    if (!this.region() || !this.reservoir() || !this.volume()) {
      this.notice.set('Please select a region and reservoir, then enter a requested volume.');
      return;
    }
    this.notice.set('Distribution plan created successfully.');
  }

  protected updateRegion(event: Event): void {
    this.region.set((event.target as HTMLSelectElement).value);
  }

  protected updateReservoir(event: Event): void {
    this.reservoir.set((event.target as HTMLSelectElement).value);
  }

  protected updateVolume(event: Event): void {
    this.volume.set((event.target as HTMLInputElement).value);
  }

  protected updateDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
  }
}
