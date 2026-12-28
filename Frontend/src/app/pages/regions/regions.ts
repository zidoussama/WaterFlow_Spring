import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  RegionPlanAllocation,
  RegionPriority,
  RegionRecord,
  RegionRequest,
  RegionService,
} from '../../core/services/region.service';

interface RegionViewModel {
  id: number;
  name: string;
  area: number;
  requirement: number;
  allocated: number;
  remaining: number;
  priority: 'High' | 'Medium' | 'Low';
}

type ModalMode = 'create' | 'edit' | null;

@Component({
  selector: 'app-regions',
  imports: [FormsModule],
  templateUrl: './regions.html',
  styleUrl: './regions.css',
})
export class Regions implements OnInit {
  private readonly regionService = inject(RegionService);

  private readonly regionRecords = signal<RegionRecord[]>([]);
  private readonly planAllocations = signal<RegionPlanAllocation[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly query = signal('');
  protected readonly areaQuery = signal('');
  protected readonly priorityFilter = signal('All priorities');
  protected readonly modalMode = signal<ModalMode>(null);
  protected readonly editingId = signal<number | null>(null);
  protected readonly regionForm = {
    nom: '',
    superficieAgricole: 0,
    besoinEau: 0,
    priority: 'HIGH' as RegionPriority,
  };

  protected readonly regions = computed<RegionViewModel[]>(() => {
    const allocations = new Map<number, number>();
    for (const plan of this.planAllocations()) {
      allocations.set(plan.region, (allocations.get(plan.region) ?? 0) + plan.volumeAttribue);
    }

    return this.regionRecords().map((region) => {
      const allocated = allocations.get(region.id) ?? 0;
      return {
        id: region.id,
        name: region.nom,
        area: region.superficieAgricole,
        requirement: region.besoinEau,
        allocated,
        remaining: Math.max(region.besoinEau - allocated, 0),
        priority: this.toDisplayPriority(region.priority),
      };
    });
  });

  protected readonly filteredRegions = computed(() => {
    const search = this.query().trim().toLowerCase();
    return this.regions().filter((region) =>
      (!search || region.name.toLowerCase().includes(search))
      && (this.priorityFilter() === 'All priorities' || region.priority === this.priorityFilter())
    );
  });

  async ngOnInit(): Promise<void> {
    await this.loadRegions();
  }

  protected async loadRegions(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const priority = this.toBackendPriority(this.priorityFilter());
      const [regions, allocations] = await Promise.all([
        priority ? this.regionService.getByPriority(priority) : this.regionService.getAll(),
        this.regionService.getAllPlanAllocations(),
      ]);
      this.regionRecords.set(regions);
      this.planAllocations.set(allocations);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'Regions could not be loaded.');
    } finally {
      this.loading.set(false);
    }
  }

  protected async searchByName(): Promise<void> {
    const name = this.query().trim();
    if (!name) {
      await this.loadRegions();
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.priorityFilter.set('All priorities');
    this.areaQuery.set('');
    try {
      this.regionRecords.set([await this.regionService.getByName(name)]);
    } catch (error: unknown) {
      this.regionRecords.set([]);
      this.error.set(error instanceof Error ? error.message : 'Region search failed.');
    } finally {
      this.loading.set(false);
    }
  }

  protected async searchByArea(): Promise<void> {
    const area = Number(this.areaQuery());
    if (!this.areaQuery().trim() || !Number.isFinite(area) || area < 0) {
      this.error.set('Enter a valid agricultural area in hectares.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.priorityFilter.set('All priorities');
    try {
      this.regionRecords.set([await this.regionService.getByAgriculturalArea(area)]);
      this.query.set('');
    } catch (error: unknown) {
      this.regionRecords.set([]);
      this.error.set(error instanceof Error ? error.message : 'Region area search failed.');
    } finally {
      this.loading.set(false);
    }
  }

  protected openCreate(): void {
    this.resetForm();
    this.editingId.set(null);
    this.error.set(null);
    this.success.set(null);
    this.modalMode.set('create');
  }

  protected async openEdit(id: number): Promise<void> {
    this.error.set(null);
    this.success.set(null);
    this.saving.set(true);
    try {
      const region = await this.regionService.getById(id);
      this.editingId.set(region.id);
      this.setForm(region);
      this.modalMode.set('edit');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'Region details could not be loaded.');
    } finally {
      this.saving.set(false);
    }
  }

  protected closeModal(): void {
    if (!this.saving()) this.modalMode.set(null);
  }

  protected async saveRegion(): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);
    const editingId = this.editingId();
    const request: RegionRequest = { ...this.regionForm };

    try {
      if (editingId === null) {
        await this.regionService.create(request);
      } else {
        await this.regionService.update(editingId, request);
      }
      this.modalMode.set(null);
      await this.loadRegions();
      this.success.set(editingId === null ? 'Region created successfully.' : 'Region updated successfully.');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The region could not be saved.');
    } finally {
      this.saving.set(false);
    }
  }

  protected async removeRegion(region: RegionViewModel): Promise<void> {
    if (!window.confirm(`Delete region "${region.name}"? This cannot be undone.`)) return;

    this.error.set(null);
    this.success.set(null);
    try {
      await this.regionService.delete(region.id);
      await this.loadRegions();
      this.success.set('Region deleted successfully.');
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The region could not be deleted.');
    }
  }

  protected clearFilters(): void {
    this.query.set('');
    this.areaQuery.set('');
    this.priorityFilter.set('All priorities');
    this.error.set(null);
    this.success.set(null);
    void this.loadRegions();
  }

  protected formatVolume(value: number): string {
    return `${new Intl.NumberFormat('en').format(value)} m³`;
  }

  protected formatArea(value: number): string {
    return `${new Intl.NumberFormat('en').format(value)} ha`;
  }

  protected toBackendPriority(priority: string): RegionPriority | null {
    switch (priority) {
      case 'High': return 'HIGH';
      case 'Medium': return 'MEDIUM';
      case 'Low': return 'LOW';
      default: return null;
    }
  }

  protected updateQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected updateAreaQuery(event: Event): void {
    this.areaQuery.set((event.target as HTMLInputElement).value);
  }

  protected updatePriority(event: Event): void {
    this.priorityFilter.set((event.target as HTMLSelectElement).value);
    this.query.set('');
    this.areaQuery.set('');
    this.success.set(null);
    void this.loadRegions();
  }

  private toDisplayPriority(priority: RegionPriority): RegionViewModel['priority'] {
    switch (priority) {
      case 'HIGH': return 'High';
      case 'MEDIUM': return 'Medium';
      case 'LOW': return 'Low';
    }
  }

  private setForm(region: RegionRecord): void {
    this.regionForm.nom = region.nom;
    this.regionForm.superficieAgricole = region.superficieAgricole;
    this.regionForm.besoinEau = region.besoinEau;
    this.regionForm.priority = region.priority;
  }

  private resetForm(): void {
    this.regionForm.nom = '';
    this.regionForm.superficieAgricole = 0;
    this.regionForm.besoinEau = 0;
    this.regionForm.priority = 'HIGH';
  }
}
