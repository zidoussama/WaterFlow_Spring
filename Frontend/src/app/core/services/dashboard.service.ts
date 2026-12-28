import { Injectable } from '@angular/core';
import api from './api.service';

export interface DashboardStatistics {
  countCritique: number;
  nbReservoirs: number;
  totalCapacity: number;
  totalCurrentLevel: number;
  totalVolumeAtribue: number;
  NbRegion: number;
}

export interface DashboardReservoir {
  id: number;
  nom: string;
  localisation: string;
  capacite: number;
  niveauActuel: number;
  statut: string;
}

export interface DashboardMeasurement {
  id: number;
  volume: number;
  reservoirId: number;
  dateMesure: string;
}

export interface DashboardRegion {
  id: number;
  nom: string;
}

export interface DashboardPlan {
  id: number;
  region: number;
  reservoirId: number;
  volumeAttribue: number;
  datePlanifiee: string;
  status: string;
}

export interface DashboardData {
  statistics: DashboardStatistics;
  reservoirs: DashboardReservoir[];
  measurements: DashboardMeasurement[];
  regions: DashboardRegion[];
  plans: DashboardPlan[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  async getDashboardData(): Promise<DashboardData> {
    const [
      statisticsResponse,
      reservoirsResponse,
      measurementsResponse,
      regionsResponse,
      plansResponse,
    ] = await Promise.all([
      api.get<DashboardStatistics>('/Distribution/plan-distribution/DahboardStatistics'),
      api.get<DashboardReservoir[]>('/Reservoirs/reservoirs/all'),
      api.get<DashboardMeasurement[]>('/Reservoirs/MesureNiveau/getAll'),
      api.get<DashboardRegion[]>('/Distribution/regions/getAll'),
      api.get<DashboardPlan[]>('/Distribution/plan-distribution/getAllPlanDistribution'),
    ]);

    return {
      statistics: statisticsResponse.data,
      reservoirs: reservoirsResponse.data,
      measurements: measurementsResponse.data,
      regions: regionsResponse.data,
      plans: plansResponse.data,
    };
  }
}
