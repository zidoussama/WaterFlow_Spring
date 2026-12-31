import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DashboardData, DashboardService } from '../../core/services/dashboard.service';

interface Metric {
  label: string;
  value: string;
  detail: string;
  icon: string;
  accent: string;
  alert?: boolean;
}

interface ReservoirSummary {
  id: number;
  name: string;
  level: number;
  current: number;
  capacity: number;
  status: 'normal' | 'warning' | 'critical';
}

interface AllocationSummary {
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

interface Activity {
  title: string;
  description: string;
  date: string;
  kind: 'measurement' | 'plan';
  critical: boolean;
}

interface ChartPoint {
  x: number;
  y: number;
  label: string;
}

const allocationColors = ['#20b0cc', '#43b7bd', '#75b7cf', '#91cfd2', '#a7cfe1'];
const allocationColorClasses = ['blue', 'cyan', 'light', 'green', 'pale'];

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  protected readonly data = signal<DashboardData | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly metrics = computed<Metric[]>(() => {
    const data = this.data();
    if (!data) return [];

    const { statistics } = data;
    const availableWater = Math.max(statistics.totalCurrentLevel - statistics.totalVolumeAtribue, 0);
    const allocationRate = statistics.totalCurrentLevel > 0
      ? Math.round((statistics.totalVolumeAtribue / statistics.totalCurrentLevel) * 100)
      : 0;
    const availableRate = statistics.totalCurrentLevel > 0
      ? Math.round((availableWater / statistics.totalCurrentLevel) * 100)
      : 0;
    const criticalReservoirCount = data.reservoirs
      .filter((reservoir) => this.getReservoirStatus(reservoir.statut, reservoir.capacite > 0
        ? Math.min(100, Math.max(0, Math.round((reservoir.niveauActuel / reservoir.capacite) * 100)))
        : 0) === 'critical')
      .length;

    return [
      { label: 'Total Reservoirs', value: String(statistics.nbReservoirs), detail: 'Across the network', icon: 'reservoir', accent: 'blue' },
      { label: 'Total Capacity', value: this.formatVolume(statistics.totalCapacity), detail: 'Combined storage', icon: 'capacity', accent: 'blue' },
      { label: 'Available Water', value: this.formatVolume(availableWater), detail: `${availableRate}% of stored water available`, icon: 'drop', accent: 'cyan' },
      { label: 'Allocated Water', value: this.formatVolume(statistics.totalVolumeAtribue), detail: `${allocationRate}% of stored water`, icon: 'allocation', accent: 'indigo' },
      { label: 'Agricultural Regions', value: String(statistics.NbRegion), detail: 'Managed regions', icon: 'map', accent: 'green' },
      { label: 'Critical Reservoirs', value: String(criticalReservoirCount), detail: criticalReservoirCount ? 'Requires attention' : 'No critical reservoirs', icon: 'warning', accent: 'red', alert: criticalReservoirCount > 0 },
    ];
  });

  protected readonly reservoirs = computed<ReservoirSummary[]>(() =>
    (this.data()?.reservoirs ?? []).map((reservoir) => {
      const ratio = reservoir.capacite > 0 ? (reservoir.niveauActuel / reservoir.capacite) * 100 : 0;
      const level = Math.min(100, Math.max(0, Math.round(ratio)));
      const status = reservoir.statut.toUpperCase();

      return {
        id: reservoir.id,
        name: reservoir.nom,
        level,
        current: reservoir.niveauActuel,
        capacity: reservoir.capacite,
        status: this.getReservoirStatus(status, level),
      };
    }),
  );

  protected readonly allocationRows = computed<AllocationSummary[]>(() => {
    const data = this.data();
    if (!data) return [];

    const allocations = new Map<number, number>();
    for (const plan of data.plans) {
      allocations.set(plan.region, (allocations.get(plan.region) ?? 0) + plan.volumeAttribue);
    }

    const total = [...allocations.values()].reduce((sum, amount) => sum + amount, 0);
    return data.regions
      .map((region, index) => {
        const amount = allocations.get(region.id) ?? 0;
        return {
          name: region.nom,
          amount,
          percentage: total > 0 ? (amount / total) * 100 : 0,
          color: allocationColorClasses[index % allocationColorClasses.length],
        };
      })
      .filter((region) => region.amount > 0)
      .sort((left, right) => right.amount - left.amount);
  });

  protected readonly allocationGradient = computed(() => {
    const rows = this.allocationRows();
    if (!rows.length) return 'conic-gradient(#e7eef3 0 100%)';

    let stop = 0;
    const stops = rows.map((row, index) => {
      const start = stop;
      stop += row.percentage;
      return `${allocationColors[allocationColorClasses.indexOf(row.color)]} ${start}% ${stop}%`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  });

  protected readonly recentActivity = computed<Activity[]>(() => {
    const data = this.data();
    if (!data) return [];

    const reservoirsById = new Map(data.reservoirs.map((reservoir) => [reservoir.id, reservoir]));
    const regionsById = new Map(data.regions.map((region) => [region.id, region]));
    const measurements: Activity[] = data.measurements.map((measurement) => {
      const reservoir = reservoirsById.get(measurement.reservoirId);
      return {
        title: 'Water measurement recorded',
        description: `${reservoir?.nom ?? `Reservoir ${measurement.reservoirId}`} · ${this.formatVolume(measurement.volume)} m³`,
        date: measurement.dateMesure,
        kind: 'measurement',
        critical: reservoir?.statut.toUpperCase() === 'CRITIQUE',
      };
    });
    const plans: Activity[] = data.plans.map((plan) => ({
      title: 'Distribution plan scheduled',
      description: `${regionsById.get(plan.region)?.nom ?? `Region ${plan.region}`} · ${this.formatVolume(plan.volumeAttribue)} m³ allocated`,
      date: plan.datePlanifiee,
      kind: 'plan',
      critical: false,
    }));

    return [...measurements, ...plans]
      .filter((activity) => Number.isFinite(new Date(activity.date).getTime()))
      .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
      .slice(0, 3);
  });

  protected readonly chartPoints = computed<ChartPoint[]>(() => {
    const data = this.data();
    if (!data) return [];

    const capacityByReservoir = new Map(data.reservoirs.map((reservoir) => [reservoir.id, reservoir.capacite]));
    const start = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const dailyLevels = new Map<string, { total: number; count: number }>();

    for (const measurement of data.measurements) {
      const timestamp = new Date(measurement.dateMesure).getTime();
      const capacity = capacityByReservoir.get(measurement.reservoirId);
      if (!Number.isFinite(timestamp) || timestamp < start || timestamp > Date.now() || !capacity || capacity <= 0) continue;

      const date = new Date(timestamp).toISOString().slice(0, 10);
      const existing = dailyLevels.get(date) ?? { total: 0, count: 0 };
      existing.total += Math.min(100, Math.max(0, (measurement.volume / capacity) * 100));
      existing.count += 1;
      dailyLevels.set(date, existing);
    }

    const entries = [...dailyLevels.entries()].sort(([left], [right]) => left.localeCompare(right));
    return entries.map(([date, value], index) => {
      const x = entries.length === 1 ? 310 : (index / (entries.length - 1)) * 620;
      const percentage = value.total / value.count;
      return {
        x,
        y: 175 - (percentage / 100) * 150,
        label: new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(`${date}T00:00:00`)),
      };
    });
  });

  protected readonly chartLine = computed(() =>
    this.chartPoints().map((point) => `${point.x},${point.y}`).join(' '),
  );

  protected readonly chartArea = computed(() => {
    const points = this.chartLine();
    return points ? `0,220 ${points} 620,220` : '';
  });

  async ngOnInit(): Promise<void> {
    await this.loadDashboard();
  }

  protected async loadDashboard(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      this.data.set(await this.dashboardService.getDashboardData());
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'The dashboard data could not be loaded.');
    } finally {
      this.loading.set(false);
    }
  }

  protected formatVolume(value: number): string {
    return new Intl.NumberFormat('en', {
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(value);
  }

  protected formatPercent(value: number): string {
    return `${Math.round(value)}%`;
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
    }).format(new Date(value));
  }

  private getReservoirStatus(status: string, level: number): ReservoirSummary['status'] {
    return status.toUpperCase() === 'CRITIQUE' || level < 20
      ? 'critical'
      : status.toUpperCase() === 'ALERTE' || level < 50
        ? 'warning'
        : 'normal';
  }
}
