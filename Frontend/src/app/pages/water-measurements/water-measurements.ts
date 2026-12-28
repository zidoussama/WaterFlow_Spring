import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReservoirRecord, ReservoirService } from '../../core/services/reservoir.service';
import {
  WaterMeasurement,
  WaterMeasurementRequest,
  WaterMeasurementService,
} from '../../core/services/water-measurement.service';

interface MeasurementRow {
  id: number;
  reservoirId: number;
  reservoir: string;
  dateMesure: string;
  volume: number;
  level: number;
}

type ModalMode = 'create' | 'edit' | null;

@Component({
  selector: 'app-water-measurements',
  imports: [FormsModule],
  templateUrl: './water-measurements.html',
  styleUrl: './water-measurements.css',
})
export class WaterMeasurements implements OnInit {
  private readonly measurementService = inject(WaterMeasurementService);
  private readonly reservoirService = inject(ReservoirService);

  private readonly measurementRecords = signal<WaterMeasurement[]>([]);
  protected readonly reservoirs = signal<ReservoirRecord[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);

  protected readonly query = signal('');
  protected readonly reservoirFilter = signal('All reservoirs');
  protected readonly page = signal(1);
  protected readonly pageSize = 10;
  protected readonly modalMode = signal<ModalMode>(null);
  protected readonly editingId = signal<number | null>(null);
  protected readonly measurementForm = {
    reservoirId: 0,
    volume: 0,
    dateMesure: this.currentLocalDateTime(),
  };

  protected readonly measurements = computed<MeasurementRow[]>(() => {
    const reservoirsById = new Map(this.reservoirs().map((reservoir) => [reservoir.id, reservoir]));
    return this.measurementRecords()
      .map((measurement) => {
        const reservoir = reservoirsById.get(measurement.reservoirId);
        const level = reservoir && reservoir.capacite > 0
          ? Math.min(100, Math.max(0, Math.round((measurement.volume / reservoir.capacite) * 100)))
          : 0;
        return {
          ...measurement,
          reservoir: reservoir?.nom ?? `Reservoir ${measurement.reservoirId}`,
          level,
        };
      })
      .sort((left, right) => new Date(right.dateMesure).getTime() - new Date(left.dateMesure).getTime());
  });

  protected readonly reservoirNames = computed(() => [
    'All reservoirs',
    ...this.reservoirs().map((reservoir) => reservoir.nom),
  ]);

  protected readonly filteredMeasurements = computed<MeasurementRow[]>(() => {
    const search = this.query().trim().toLowerCase();
    return this.measurements().filter((item) =>
      (!search || item.reservoir.toLowerCase().includes(search) || this.formatDate(item.dateMesure).toLowerCase().includes(search))
      && (this.reservoirFilter() === 'All reservoirs' || item.reservoir === this.reservoirFilter())
    );
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredMeasurements().length / this.pageSize)),
  );

  protected readonly pagedMeasurements = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredMeasurements().slice(start, start + this.pageSize);
  });

  protected readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1),
  );

  protected readonly visibleRange = computed(() => {
    const total = this.filteredMeasurements().length;
    if (!total) return '0 records';
    const start = (this.page() - 1) * this.pageSize + 1;
    const end = Math.min(this.page() * this.pageSize, total);
    return `${start}-${end} of ${total}`;
  });

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  protected async loadData(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const [measurements, reservoirs] = await Promise.all([
        this.measurementService.getAll(),
        this.reservoirService.getAll(),
      ]);
      this.measurementRecords.set(measurements);
      this.reservoirs.set(reservoirs);
      this.page.set(1);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'Water measurements could not be loaded.');
    } finally {
      this.loading.set(false);
    }
  }

  protected openCreate(): void {
    this.error.set(null);
    this.success.set(null);
    this.editingId.set(null);
    this.measurementForm.reservoirId = this.reservoirs()[0]?.id ?? 0;
    this.measurementForm.volume = 0;
    this.measurementForm.dateMesure = this.currentLocalDateTime();
    this.modalMode.set('create');
  }

  protected async openEdit(measurementId: number): Promise<void> {
    this.error.set(null);
    this.success.set(null);
    this.saving.set(true);
    try {
      const measurement = await this.measurementService.getById(measurementId);
      this.editingId.set(measurement.id);
      this.measurementForm.reservoirId = measurement.reservoirId;
      this.measurementForm.volume = measurement.volume;
      this.measurementForm.dateMesure = this.toLocalInputValue(measurement.dateMesure);
      this.modalMode.set('edit');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'Measurement details could not be loaded.');
    } finally {
      this.saving.set(false);
    }
  }

  protected closeModal(): void {
    if (!this.saving()) this.modalMode.set(null);
  }

  protected async saveMeasurement(): Promise<void> {
    const editingId = this.editingId();
    if (!this.measurementForm.reservoirId) {
      this.error.set('Select a reservoir before saving the measurement.');
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);
    const request: WaterMeasurementRequest = {
      reservoirId: Number(this.measurementForm.reservoirId),
      volume: Number(this.measurementForm.volume),
      dateMesure: this.toBackendDateTime(this.measurementForm.dateMesure),
    };

    try {
      if (editingId === null) {
        await this.measurementService.create(request);
      } else {
        await this.measurementService.update(editingId, request);
      }
      this.modalMode.set(null);
      await this.loadData();
      this.success.set(editingId === null
        ? 'Measurement created successfully.'
        : 'Measurement updated successfully.');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The measurement could not be saved.');
    } finally {
      this.saving.set(false);
    }
  }

  protected async removeMeasurement(measurement: MeasurementRow): Promise<void> {
    if (!window.confirm(`Delete the measurement for ${measurement.reservoir} recorded on ${this.formatDate(measurement.dateMesure)}?`)) return;

    this.error.set(null);
    this.success.set(null);
    try {
      await this.measurementService.delete(measurement.id);
      await this.loadData();
      this.success.set('Measurement deleted successfully.');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The measurement could not be deleted.');
    }
  }

  protected formatVolume(value: number): string {
    return `${new Intl.NumberFormat('en').format(value)} m³`;
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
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
    if (page >= 1 && page <= this.totalPages()) this.page.set(page);
  }

  private currentLocalDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }

  private toLocalInputValue(dateTime: string): string {
    return dateTime.slice(0, 16);
  }

  private toBackendDateTime(dateTime: string): string {
    return dateTime.length === 16 ? `${dateTime}:00` : dateTime;
  }
}
