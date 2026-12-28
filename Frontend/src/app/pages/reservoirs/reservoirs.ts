import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ReservoirMeasurementRequest,
  ReservoirRecord,
  ReservoirRequest,
  ReservoirService,
  ReservoirStatistics,
} from '../../core/services/reservoir.service';

interface ReservoirViewModel {
  id: number;
  name: string;
  location: string;
  capacity: number;
  current: number;
  fill: number;
  status: 'Normal' | 'Warning' | 'Critical';
}

type ReservoirStatus = 'NORMAL' | 'ALERTE' | 'CRITIQUE';
type ModalMode = 'create' | 'edit' | 'measurement' | null;

@Component({
  selector: 'app-reservoirs',
  imports: [FormsModule],
  templateUrl: './reservoirs.html',
  styleUrl: './reservoirs.css',
})
export class Reservoirs implements OnInit {
  private readonly reservoirService = inject(ReservoirService);

  private readonly reservoirRecords = signal<ReservoirRecord[]>([]);
  protected readonly statistics = signal<ReservoirStatistics | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);

  protected readonly query = signal('');
  protected readonly statusFilter = signal('All statuses');
  protected readonly modalMode = signal<ModalMode>(null);
  protected readonly editingId = signal<number | null>(null);
  protected readonly measurementReservoir = signal<ReservoirViewModel | null>(null);
  protected readonly reservoirForm = {
    nom: '',
    localisation: '',
    capacite: 0,
    niveauActuel: 0,
    statut: 'NORMAL' as ReservoirStatus,
  };
  protected readonly measurementForm = {
    volume: 0,
    dateMesure: this.currentLocalDateTime(),
  };

  protected readonly reservoirs = computed<ReservoirViewModel[]>(() =>
    this.reservoirRecords().map((reservoir) => this.toViewModel(reservoir)),
  );

  protected readonly filteredReservoirs = computed<ReservoirViewModel[]>(() => {
    const search = this.query().trim().toLowerCase();
    return this.reservoirs().filter(reservoir =>
      (!search || reservoir.name.toLowerCase().includes(search) || reservoir.location.toLowerCase().includes(search))
      && (this.statusFilter() === 'All statuses' || reservoir.status === this.statusFilter())
    );
  });

  async ngOnInit(): Promise<void> {
    await this.loadReservoirs();
  }

  protected async loadReservoirs(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const selectedStatus = this.toBackendStatus(this.statusFilter());
      const [reservoirs, statistics] = await Promise.all([
        selectedStatus
          ? this.reservoirService.getByStatus(selectedStatus)
          : this.reservoirService.getAll(),
        this.reservoirService.getStatistics(),
      ]);
      this.reservoirRecords.set(reservoirs);
      this.statistics.set(statistics);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'Reservoirs could not be loaded.');
    } finally {
      this.loading.set(false);
    }
  }

  protected async searchByName(): Promise<void> {
    const name = this.query().trim();
    if (!name) {
      await this.loadReservoirs();
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.statusFilter.set('All statuses');
    try {
      const reservoir = await this.reservoirService.getByName(name);
      this.reservoirRecords.set([reservoir]);
    } catch (error: unknown) {
      this.reservoirRecords.set([]);
      this.error.set(error instanceof Error ? error.message : 'Reservoir search failed.');
    } finally {
      this.loading.set(false);
    }
  }

  protected async openEdit(reservoirId: number): Promise<void> {
    this.error.set(null);
    this.success.set(null);
    this.saving.set(true);

    try {
      const reservoir = await this.reservoirService.getById(reservoirId);
      this.editingId.set(reservoir.id);
      this.setReservoirForm(reservoir);
      this.modalMode.set('edit');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'Reservoir details could not be loaded.');
    } finally {
      this.saving.set(false);
    }
  }

  protected openCreate(): void {
    this.resetReservoirForm();
    this.editingId.set(null);
    this.error.set(null);
    this.success.set(null);
    this.modalMode.set('create');
  }

  protected openMeasurement(reservoir: ReservoirViewModel): void {
    this.measurementReservoir.set(reservoir);
    this.measurementForm.volume = reservoir.current;
    this.measurementForm.dateMesure = this.currentLocalDateTime();
    this.error.set(null);
    this.success.set(null);
    this.modalMode.set('measurement');
  }

  protected closeModal(): void {
    if (!this.saving()) this.modalMode.set(null);
  }

  protected async saveReservoir(): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    const request: ReservoirRequest = { ...this.reservoirForm };
    const editingId = this.editingId();

    try {
      if (editingId === null) {
        await this.reservoirService.create(request);
      } else {
        await this.reservoirService.update(editingId, request);
      }

      this.modalMode.set(null);
      await this.loadReservoirs();
      this.success.set(editingId === null
        ? 'Reservoir created successfully.'
        : 'Reservoir updated successfully.');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The reservoir could not be saved.');
    } finally {
      this.saving.set(false);
    }
  }

  protected async removeReservoir(reservoir: ReservoirViewModel): Promise<void> {
    if (!window.confirm(`Delete reservoir "${reservoir.name}"? This cannot be undone.`)) return;

    this.error.set(null);
    this.success.set(null);
    try {
      await this.reservoirService.delete(reservoir.id);
      this.success.set('Reservoir deleted successfully.');
      await this.loadReservoirs();
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The reservoir could not be deleted.');
    }
  }

  protected async saveMeasurement(): Promise<void> {
    const reservoir = this.measurementReservoir();
    if (!reservoir) return;

    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    const request: ReservoirMeasurementRequest = {
      volume: Number(this.measurementForm.volume),
      reservoirId: reservoir.id,
      dateMesure: this.measurementForm.dateMesure,
    };

    try {
      await this.reservoirService.createMeasurement(request);
      this.modalMode.set(null);
      await this.loadReservoirs();
      this.success.set('Water measurement recorded successfully.');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The water measurement could not be recorded.');
    } finally {
      this.saving.set(false);
    }
  }

  protected clearSearch(): void {
    this.query.set('');
    void this.loadReservoirs();
  }

  protected formatVolume(value: number): string {
    return `${new Intl.NumberFormat('en').format(value)} m³`;
  }

  protected toBackendStatus(status: string): ReservoirStatus | null {
    switch (status) {
      case 'Normal':
      case 'NORMAL': return 'NORMAL';
      case 'Warning':
      case 'ALERTE': return 'ALERTE';
      case 'Critical':
      case 'CRITIQUE': return 'CRITIQUE';
      default: return null;
    }
  }

  private setReservoirForm(reservoir: ReservoirRecord): void {
    this.reservoirForm.nom = reservoir.nom;
    this.reservoirForm.localisation = reservoir.localisation;
    this.reservoirForm.capacite = reservoir.capacite;
    this.reservoirForm.niveauActuel = reservoir.niveauActuel;
    this.reservoirForm.statut = this.toBackendStatus(reservoir.statut) ?? 'NORMAL';
  }

  private resetReservoirForm(): void {
    this.reservoirForm.nom = '';
    this.reservoirForm.localisation = '';
    this.reservoirForm.capacite = 0;
    this.reservoirForm.niveauActuel = 0;
    this.reservoirForm.statut = 'NORMAL';
  }

  private currentLocalDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }

  private toViewModel(reservoir: ReservoirRecord): ReservoirViewModel {
    const fill = reservoir.capacite > 0
      ? Math.min(100, Math.max(0, Math.round((reservoir.niveauActuel / reservoir.capacite) * 100)))
      : 0;
    const backendStatus = reservoir.statut.toUpperCase();
    const status = backendStatus === 'CRITIQUE' || fill < 20
      ? 'Critical'
      : backendStatus === 'ALERTE' || fill < 50
        ? 'Warning'
        : 'Normal';

    return {
      id: reservoir.id,
      name: reservoir.nom,
      location: reservoir.localisation,
      capacity: reservoir.capacite,
      current: reservoir.niveauActuel,
      fill,
      status,
    };
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected updateStatus(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
    this.query.set('');
    this.success.set(null);
    void this.loadReservoirs();
  }
}
