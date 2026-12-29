import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import axios from 'axios';
import { DistributionPlanRecord, DistributionPlanRequest, DistributionPlanService, DistributionPlanStatus } from '../../core/services/distribution-plan.service';
import { RegionRecord, RegionService } from '../../core/services/region.service';
import { ReservoirRecord, ReservoirService } from '../../core/services/reservoir.service';

type PlanDisplayStatus = 'Completed' | 'Scheduled' | 'Restricted' | 'Rejected';
type ModalMode = 'create' | 'edit' | 'view' | null;

interface DistributionPlanRow {
  id: number;
  regionId: number;
  region: string;
  reservoirId: number;
  reservoir: string;
  volume: number;
  date: string;
  status: PlanDisplayStatus;
}

@Component({
  selector: 'app-distribution-plans',
  imports: [FormsModule],
  templateUrl: './distribution-plans.html',
  styleUrl: './distribution-plans.css',
})
export class DistributionPlans implements OnInit {
  private readonly planService = inject(DistributionPlanService);
  private readonly regionService = inject(RegionService);
  private readonly reservoirService = inject(ReservoirService);

  private readonly planRecords = signal<DistributionPlanRecord[]>([]);
  protected readonly regions = signal<RegionRecord[]>([]);
  protected readonly reservoirs = signal<ReservoirRecord[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly query = signal('');
  protected readonly statusFilter = signal('All statuses');
  protected readonly regionFilter = signal('All regions');
  protected readonly reservoirFilter = signal('All reservoirs');
  protected readonly dateFilter = signal('');
  protected readonly modalMode = signal<ModalMode>(null);
  protected readonly editingId = signal<number | null>(null);
  protected readonly selectedPlan = signal<DistributionPlanRow | null>(null);
  protected readonly page = signal(1);
  protected readonly pageSize = 10;

  protected readonly planForm = {
    region: 0,
    reservoirId: 0,
    volumeAttribue: 0,
    datePlanifiee: this.currentLocalDateTime(),
    status: 'SHCEDULED' as DistributionPlanStatus,
  };

  protected readonly plans = computed<DistributionPlanRow[]>(() => {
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
      status: this.toDisplayStatus(plan.status),
    }));
  });

  protected readonly filteredPlans = computed<DistributionPlanRow[]>(() => {
    const search = this.query().trim().toLowerCase();
    return this.plans().filter((plan) =>
      (!search || this.planLabel(plan.id).toLowerCase().includes(search)
        || plan.region.toLowerCase().includes(search)
        || plan.reservoir.toLowerCase().includes(search))
      && (this.statusFilter() === 'All statuses' || plan.status === this.statusFilter())
      && (this.regionFilter() === 'All regions' || plan.regionId === Number(this.regionFilter()))
      && (this.reservoirFilter() === 'All reservoirs' || plan.reservoirId === Number(this.reservoirFilter()))
    );
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredPlans().length / this.pageSize)),
  );
  protected readonly pagedPlans = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredPlans().slice(start, start + this.pageSize);
  });
  protected readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1),
  );
  protected readonly visibleRange = computed(() => {
    const total = this.filteredPlans().length;
    if (!total) return '0 records';
    const start = (this.page() - 1) * this.pageSize + 1;
    return `${start}-${Math.min(this.page() * this.pageSize, total)} of ${total}`;
  });

  async ngOnInit(): Promise<void> {
    await this.loadPlans();
  }

  protected async loadPlans(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const [plans, regions, reservoirs] = await Promise.all([
        this.getFilteredPlans(),
        this.regionService.getAll(),
        this.reservoirService.getAll(),
      ]);
      this.planRecords.set(plans);
      this.regions.set(regions);
      this.reservoirs.set(reservoirs);
      this.page.set(1);
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'Distribution plans could not be loaded.'));
    } finally {
      this.loading.set(false);
    }
  }

  private async getFilteredPlans(): Promise<DistributionPlanRecord[]> {
    const dateTime = this.dateFilter();
    if (dateTime) {
      const date = dateTime.length === 16 ? `${dateTime}:00` : dateTime;
      try {
        return [await this.planService.getByDate(date)];
      } catch (error: unknown) {
        if (axios.isAxiosError(error) && error.response?.status === 404) return [];
        throw error;
      }
    }

    const regionId = Number(this.regionFilter());
    if (Number.isInteger(regionId) && regionId > 0) return this.planService.getByRegion(regionId);

    const reservoirId = Number(this.reservoirFilter());
    if (Number.isInteger(reservoirId) && reservoirId > 0) return this.planService.getByReservoir(reservoirId);

    const status = this.toBackendStatus(this.statusFilter());
    if (status) return this.planService.getByStatus(status);
    return this.planService.getAll();
  }

  protected openCreate(): void {
    this.planForm.region = this.regions()[0]?.id ?? 0;
    this.planForm.reservoirId = this.reservoirs()[0]?.id ?? 0;
    this.planForm.volumeAttribue = 0;
    this.planForm.datePlanifiee = this.currentLocalDateTime();
    this.planForm.status = 'SHCEDULED';
    this.editingId.set(null);
    this.selectedPlan.set(null);
    this.error.set(null);
    this.success.set(null);
    this.modalMode.set('create');
  }

  protected async openEdit(planId: number): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);
    try {
      const plan = await this.planService.getById(planId);
      this.editingId.set(plan.id);
      this.setPlanForm(plan);
      this.modalMode.set('edit');
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'Plan details could not be loaded.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async openView(planId: number): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    try {
      const record = await this.planService.getById(planId);
      const region = this.regions().find((item) => item.id === record.region);
      const reservoir = this.reservoirs().find((item) => item.id === record.reservoirId);
      this.selectedPlan.set({
        id: record.id,
        regionId: record.region,
        region: region?.nom ?? `Region ${record.region}`,
        reservoirId: record.reservoirId,
        reservoir: reservoir?.nom ?? `Reservoir ${record.reservoirId}`,
        volume: record.volumeAttribue,
        date: record.datePlanifiee,
        status: this.toDisplayStatus(record.status),
      });
      this.modalMode.set('view');
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'Plan details could not be loaded.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected closeModal(): void {
    if (!this.saving()) this.modalMode.set(null);
  }

  protected async savePlan(): Promise<void> {
    if (!this.planForm.region || !this.planForm.reservoirId) {
      this.error.set('Select both a region and a reservoir.');
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);
    const id = this.editingId();
    const request: DistributionPlanRequest = {
      region: Number(this.planForm.region),
      reservoirId: Number(this.planForm.reservoirId),
      volumeAttribue: Number(this.planForm.volumeAttribue),
      datePlanifiee: this.toBackendDateTime(this.planForm.datePlanifiee),
      status: this.planForm.status,
    };

    try {
      if (id === null) await this.planService.create(request);
      else await this.planService.update(id, request);
      this.clearFiltersState();
      this.modalMode.set(null);
      await this.loadPlans();
      this.success.set(id === null ? 'Distribution plan created.' : 'Distribution plan updated.');
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'The distribution plan could not be saved.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async removePlan(plan: DistributionPlanRow): Promise<void> {
    if (!window.confirm(`Delete plan ${this.planLabel(plan.id)}? This cannot be undone.`)) return;
    this.error.set(null);
    this.success.set(null);
    try {
      await this.planService.delete(plan.id);
      await this.loadPlans();
      this.success.set('Distribution plan deleted.');
    } catch (error: unknown) {
      this.error.set(this.getErrorMessage(error, 'The distribution plan could not be deleted.'));
    }
  }

  protected clearFilters(): void {
    this.query.set('');
    this.statusFilter.set('All statuses');
    this.regionFilter.set('All regions');
    this.reservoirFilter.set('All reservoirs');
    this.dateFilter.set('');
    this.success.set(null);
    void this.loadPlans();
  }

  protected planLabel(id: number): string {
    return `DP-${String(id).padStart(3, '0')}`;
  }

  protected formatVolume(value: number): string {
    return `${new Intl.NumberFormat('en').format(value)} m³`;
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  }

  protected canManage(status: PlanDisplayStatus): boolean {
    return status === 'Scheduled';
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected async updateStatus(event: Event): Promise<void> {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
    await this.loadPlans();
  }

  protected async updateRegion(event: Event): Promise<void> {
    this.regionFilter.set((event.target as HTMLSelectElement).value);
    await this.loadPlans();
  }

  protected async updateReservoir(event: Event): Promise<void> {
    this.reservoirFilter.set((event.target as HTMLSelectElement).value);
    await this.loadPlans();
  }

  protected async updateDate(event: Event): Promise<void> {
    const value = (event.target as HTMLInputElement).value;
    this.dateFilter.set(value);
    if (value) {
      this.regionFilter.set('All regions');
      this.reservoirFilter.set('All reservoirs');
      this.statusFilter.set('All statuses');
    }
    await this.loadPlans();
  }

  protected setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) this.page.set(page);
  }

  private clearFiltersState(): void {
    this.query.set('');
    this.statusFilter.set('All statuses');
    this.regionFilter.set('All regions');
    this.reservoirFilter.set('All reservoirs');
    this.dateFilter.set('');
  }

  private setPlanForm(plan: DistributionPlanRecord): void {
    this.planForm.region = plan.region;
    this.planForm.reservoirId = plan.reservoirId;
    this.planForm.volumeAttribue = plan.volumeAttribue;
    this.planForm.datePlanifiee = plan.datePlanifiee.slice(0, 16);
    this.planForm.status = plan.status;
  }

  private toBackendStatus(status: string): DistributionPlanStatus | null {
    switch (status) {
      case 'Completed': return 'COMPLETED';
      case 'Scheduled': return 'SHCEDULED';
      case 'Restricted': return 'RESTRECTED';
      case 'Rejected': return 'REJECTED';
      default: return null;
    }
  }

  private toDisplayStatus(status: DistributionPlanStatus): PlanDisplayStatus {
    switch (status) {
      case 'COMPLETED': return 'Completed';
      case 'SHCEDULED': return 'Scheduled';
      case 'RESTRECTED': return 'Restricted';
      case 'REJECTED': return 'Rejected';
    }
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
          if (typeof body[key] === 'string' && body[key].trim()) {
            return body[key];
          }
        }
        if (typeof body['error'] === 'string') {
          return `${body['error']}${error.response?.status ? ` (${error.response.status})` : ''}`;
        }
      }
    }

    return error instanceof Error ? error.message : fallback;
  }
}
