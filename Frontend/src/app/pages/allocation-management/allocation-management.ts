import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import axios from 'axios';
import {
  DistributionPlanRecord,
  DistributionPlanRequest,
  DistributionPlanService,
  DistributionPlanStatus,
  DistributionPlanStatistics,
} from '../../core/services/distribution-plan.service';
import { RegionRecord, RegionService } from '../../core/services/region.service';
import { ReservoirRecord, ReservoirService } from '../../core/services/reservoir.service';

type PlanMode = 'create' | 'edit' | 'view' | null;

interface AllocationRow {
  id: number;
  regionId: number;
  region: string;
  reservoirId: number;
  reservoir: string;
  volume: number;
  date: string;
  status: DistributionPlanStatus;
}

interface RegionAllocation {
  id: number;
  name: string;
  volume: number;
  share: number;
  color: string;
}

@Component({
  selector: 'app-allocation-management',
  imports: [DecimalPipe, FormsModule],
  templateUrl: './allocation-management.html',
  styleUrl: './allocation-management.css',
})
export class AllocationManagement implements OnInit {
  private readonly planService = inject(DistributionPlanService);
  private readonly regionService = inject(RegionService);
  private readonly reservoirService = inject(ReservoirService);
  private planLoadSequence = 0;

  private readonly planRecords = signal<DistributionPlanRecord[]>([]);
  protected readonly regions = signal<RegionRecord[]>([]);
  protected readonly reservoirs = signal<ReservoirRecord[]>([]);
  protected readonly statistics = signal<DistributionPlanStatistics | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly query = signal('');
  protected readonly regionFilter = signal('');
  protected readonly reservoirFilter = signal('');
  protected readonly statusFilter = signal('');
  protected readonly dateFilter = signal('');
  protected readonly planMode = signal<PlanMode>(null);
  protected readonly editingId = signal<number | null>(null);
  protected readonly selectedPlan = signal<AllocationRow | null>(null);

  protected readonly planForm = {
    region: 0,
    reservoirId: 0,
    volumeAttribue: 0,
    datePlanifiee: this.currentLocalDateTime(),
    status: 'SHCEDULED' as DistributionPlanStatus,
  };

  private readonly allocationColors = ['#20b0cc', '#43b7bd', '#75b7cf', '#91cfd2', '#a7cfe1'];

  protected readonly plans = computed<AllocationRow[]>(() => {
    const regionNames = new Map(this.regions().map((region) => [region.id, region.nom]));
    const reservoirNames = new Map(this.reservoirs().map((reservoir) => [reservoir.id, reservoir.nom]));
    return this.planRecords().map((plan) => ({
      id: plan.id,
      regionId: plan.region,
      region: regionNames.get(plan.region) ?? `Region ${plan.region}`,
      reservoirId: plan.reservoirId,
      reservoir: reservoirNames.get(plan.reservoirId) ?? `Reservoir ${plan.reservoirId}`,
      volume: plan.volumeAttribue,
      date: plan.datePlanifiee,
      status: plan.status,
    }));
  });

  protected readonly filteredPlans = computed(() => {
    const search = this.query().trim().toLowerCase();
    return this.plans().filter((plan) =>
      (!search || `DP-${String(plan.id).padStart(3, '0')}`.toLowerCase().includes(search)
        || plan.region.toLowerCase().includes(search)
        || plan.reservoir.toLowerCase().includes(search))
      && (!this.regionFilter() || plan.regionId === Number(this.regionFilter()))
      && (!this.reservoirFilter() || plan.reservoirId === Number(this.reservoirFilter()))
      && (!this.statusFilter() || plan.status === this.statusFilter())
    );
  });

  protected readonly totalCurrentWater = computed(() =>
    this.statistics()?.totalCurrentLevel ?? 0,
  );
  protected readonly totalAllocated = computed(() =>
    this.statistics()?.totalVolumeAtribue ?? 0,
  );
  protected readonly remainingWater = computed(() =>
    Math.max(0, this.totalCurrentWater() - this.totalAllocated()),
  );
  protected readonly regionalDemand = computed(() =>
    this.regions().reduce((total, region) => total + region.besoinEau, 0),
  );
  protected readonly regionAllocations = computed<RegionAllocation[]>(() => {
    const volumes = new Map<number, number>();
    for (const plan of this.planRecords()) {
      volumes.set(plan.region, (volumes.get(plan.region) ?? 0) + plan.volumeAttribue);
    }

    return this.regions()
      .map((region, index) => {
        const volume = volumes.get(region.id) ?? 0;
        return {
          id: region.id,
          name: region.nom,
          volume,
          share: this.totalAllocated() > 0 ? (volume / this.totalAllocated()) * 100 : 0,
          color: this.allocationColors[index % this.allocationColors.length],
        };
      })
      .filter((region) => region.volume > 0)
      .sort((left, right) => right.volume - left.volume);
  });
  protected readonly allocationChart = computed(() => {
    const allocations = this.regionAllocations();
    if (!allocations.length) return 'conic-gradient(#e7eef3 0 100%)';

    let offset = 0;
    const slices = allocations.map((allocation) => {
      const start = offset;
      offset += allocation.share;
      return `${allocation.color} ${start}% ${offset}%`;
    });
    return `conic-gradient(${slices.join(', ')})`;
  });

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  protected async loadData(): Promise<void> {
    const requestSequence = ++this.planLoadSequence;
    this.loading.set(true);
    this.error.set(null);
    try {
      const [plans, regions, reservoirs, statistics] = await Promise.all([
        this.getFilteredPlans(),
        this.regionService.getAll(),
        this.reservoirService.getAll(),
        this.planService.getStatistics(),
      ]);
      if (requestSequence !== this.planLoadSequence) return;
      this.planRecords.set(plans);
      this.regions.set(regions);
      this.reservoirs.set(reservoirs);
      this.statistics.set(statistics);
    } catch (error: unknown) {
      if (requestSequence === this.planLoadSequence) {
        this.error.set(this.getErrorMessage(error, 'Allocation data could not be loaded.'));
      }
    } finally {
      if (requestSequence === this.planLoadSequence) this.loading.set(false);
    }
  }

  private async loadPlans(): Promise<void> {
    const requestSequence = ++this.planLoadSequence;
    this.loading.set(true);
    this.error.set(null);
    try {
      const plans = await this.getFilteredPlans();
      if (requestSequence === this.planLoadSequence) this.planRecords.set(plans);
    } catch (error: unknown) {
      if (requestSequence === this.planLoadSequence) {
        this.error.set(this.getErrorMessage(error, 'Allocation plans could not be loaded.'));
      }
    } finally {
      if (requestSequence === this.planLoadSequence) this.loading.set(false);
    }
  }

  private async getFilteredPlans(): Promise<DistributionPlanRecord[]> {
    if (this.dateFilter()) {
      const date = this.toBackendDateTime(this.dateFilter());
      try {
        return [await this.planService.getByDate(date)];
      } catch (error: unknown) {
        if (axios.isAxiosError(error) && error.response?.status === 404) return [];
        throw error;
      }
    }

    const regionId = Number(this.regionFilter());
    if (regionId > 0) return this.planService.getByRegion(regionId);

    const reservoirId = Number(this.reservoirFilter());
    if (reservoirId > 0) return this.planService.getByReservoir(reservoirId);

    if (this.statusFilter()) {
      return this.planService.getByStatus(this.statusFilter() as DistributionPlanStatus);
    }

    return this.planService.getAll();
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.selectedPlan.set(null);
    this.planForm.region = this.regions()[0]?.id ?? 0;
    this.planForm.reservoirId = this.reservoirs()[0]?.id ?? 0;
    this.planForm.volumeAttribue = 0;
    this.planForm.datePlanifiee = this.currentLocalDateTime();
    this.planForm.status = 'SHCEDULED';
    this.error.set(null);
    this.success.set(null);
    this.planMode.set('create');
  }

  protected async openEdit(id: number): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    try {
      const plan = await this.planService.getById(id);
      this.editingId.set(plan.id);
      this.setPlanForm(plan);
      this.planMode.set('edit');
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'Allocation details could not be loaded.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async openView(id: number): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    try {
      const plan = await this.planService.getById(id);
      const region = this.regions().find((item) => item.id === plan.region);
      const reservoir = this.reservoirs().find((item) => item.id === plan.reservoirId);
      this.selectedPlan.set({
        id: plan.id,
        regionId: plan.region,
        region: region?.nom ?? `Region ${plan.region}`,
        reservoirId: plan.reservoirId,
        reservoir: reservoir?.nom ?? `Reservoir ${plan.reservoirId}`,
        volume: plan.volumeAttribue,
        date: plan.datePlanifiee,
        status: plan.status,
      });
      this.planMode.set('view');
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'Allocation details could not be loaded.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected closeModal(): void {
    if (!this.saving()) this.planMode.set(null);
  }

  protected async savePlan(): Promise<void> {
    if (!this.planForm.region || !this.planForm.reservoirId) {
      this.error.set('Select both a region and a reservoir.');
      return;
    }
    if (!Number.isFinite(Number(this.planForm.volumeAttribue)) || Number(this.planForm.volumeAttribue) <= 0) {
      this.error.set('Enter a water volume greater than zero.');
      return;
    }

    const request: DistributionPlanRequest = {
      region: Number(this.planForm.region),
      reservoirId: Number(this.planForm.reservoirId),
      volumeAttribue: Number(this.planForm.volumeAttribue),
      datePlanifiee: this.toBackendDateTime(this.planForm.datePlanifiee),
      status: this.planForm.status,
    };
    const id = this.editingId();
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      if (id === null) await this.planService.create(request);
      else await this.planService.update(id, request);
      this.planMode.set(null);
      this.clearFiltersState();
      this.success.set(id === null ? 'Allocation created successfully.' : 'Allocation updated successfully.');
      await this.loadData();
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'The allocation could not be saved.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async removePlan(plan: AllocationRow): Promise<void> {
    if (!window.confirm(`Delete allocation DP-${String(plan.id).padStart(3, '0')}? This cannot be undone.`)) return;
    this.error.set(null);
    this.success.set(null);
    try {
      await this.planService.delete(plan.id);
      this.success.set('Allocation deleted successfully.');
      await this.loadData();
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'The allocation could not be deleted.'));
    }
  }

  protected async updateRegionFilter(value: string): Promise<void> {
    this.regionFilter.set(value);
    this.dateFilter.set('');
    await this.loadPlans();
  }

  protected async updateReservoirFilter(value: string): Promise<void> {
    this.reservoirFilter.set(value);
    this.dateFilter.set('');
    await this.loadPlans();
  }

  protected async updateStatusFilter(value: string): Promise<void> {
    this.statusFilter.set(value);
    this.dateFilter.set('');
    await this.loadPlans();
  }

  protected async updateDateFilter(event: Event): Promise<void> {
    this.dateFilter.set((event.target as HTMLInputElement).value);
    if (this.dateFilter()) {
      this.regionFilter.set('');
      this.reservoirFilter.set('');
      this.statusFilter.set('');
    }
    await this.loadPlans();
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected clearFilters(): void {
    this.query.set('');
    this.regionFilter.set('');
    this.reservoirFilter.set('');
    this.statusFilter.set('');
    this.dateFilter.set('');
    void this.loadPlans();
  }

  protected formatVolume(value: number): string {
    return `${new Intl.NumberFormat('en').format(value)} m³`;
  }

  protected formatDate(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }

  protected statusLabel(status: DistributionPlanStatus): string {
    switch (status) {
      case 'COMPLETED': return 'Completed';
      case 'SHCEDULED': return 'Scheduled';
      case 'RESTRECTED': return 'Restricted';
      case 'REJECTED': return 'Rejected';
    }
  }

  protected planLabel(id: number): string {
    return `DP-${String(id).padStart(3, '0')}`;
  }

  private setPlanForm(plan: DistributionPlanRecord): void {
    this.planForm.region = plan.region;
    this.planForm.reservoirId = plan.reservoirId;
    this.planForm.volumeAttribue = plan.volumeAttribue;
    this.planForm.datePlanifiee = plan.datePlanifiee.slice(0, 16);
    this.planForm.status = plan.status;
  }

  private clearFiltersState(): void {
    this.query.set('');
    this.regionFilter.set('');
    this.reservoirFilter.set('');
    this.statusFilter.set('');
    this.dateFilter.set('');
  }

  private currentLocalDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }

  private toBackendDateTime(dateTime: string): string {
    return dateTime.length === 16 ? `${dateTime}:00` : dateTime;
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError(error)) {
      const response = error.response?.data as unknown;
      if (typeof response === 'string' && response.trim()) return response;
      if (typeof response === 'object' && response !== null) {
        const body = response as Record<string, unknown>;
        for (const key of ['message', 'detail', 'title'] as const) {
          if (typeof body[key] === 'string' && body[key].trim()) return body[key];
        }
        if (typeof body['error'] === 'string') {
          return `${body['error']}${error.response?.status ? ` (${error.response.status})` : ''}`;
        }
      }
    }
    return error instanceof Error ? error.message : fallback;
  }
}
