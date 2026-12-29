import { Injectable } from '@angular/core';
import api from './api.service';

export type DistributionPlanStatus = 'COMPLETED' | 'REJECTED' | 'SHCEDULED' | 'RESTRECTED';

export interface DistributionPlanRecord {
  id: number;
  region: number;
  reservoirId: number;
  volumeAttribue: number;
  datePlanifiee: string;
  status: DistributionPlanStatus;
}

export interface DistributionPlanRequest {
  id?: number;
  region: number;
  reservoirId: number;
  volumeAttribue: number;
  datePlanifiee: string;
  status: DistributionPlanStatus;
}

export interface DistributionPlanStatistics {
  countCritique: number;
  nbReservoirs: number;
  totalCapacity: number;
  totalCurrentLevel: number;
  totalVolumeAtribue: number;
  NbRegion: number;
}

@Injectable({ providedIn: 'root' })
export class DistributionPlanService {
  async getAll(): Promise<DistributionPlanRecord[]> {
    const response = await api.get<DistributionPlanRecord[]>(
      '/Distribution/plan-distribution/getAllPlanDistribution',
    );
    return response.data;
  }

  async getById(id: number): Promise<DistributionPlanRecord> {
    const response = await api.get<DistributionPlanRecord>(
      `/Distribution/plan-distribution/getPlanDistributionById/${id}`,
    );
    return response.data;
  }

  async getByRegion(regionId: number): Promise<DistributionPlanRecord[]> {
    const response = await api.get<DistributionPlanRecord[]>(
      `/Distribution/plan-distribution/getPlanByRegionId/${regionId}`,
    );
    return response.data;
  }

  async getByReservoir(reservoirId: number): Promise<DistributionPlanRecord[]> {
    const response = await api.get<DistributionPlanRecord[]>(
      `/Distribution/plan-distribution/getPlanByReservoirId/${reservoirId}`,
    );
    return response.data;
  }

  async getByDate(dateTime: string): Promise<DistributionPlanRecord> {
    const response = await api.get<DistributionPlanRecord>(
      `/Distribution/plan-distribution/getPlanByDatePlanifiee/${encodeURIComponent(dateTime)}`,
    );
    return response.data;
  }

  async getByStatus(status: DistributionPlanStatus): Promise<DistributionPlanRecord[]> {
    const response = await api.get<DistributionPlanRecord[]>(
      `/Distribution/plan-distribution/getPlanDistributionByStatus/${status}`,
    );
    return response.data;
  }

  async getStatistics(): Promise<DistributionPlanStatistics> {
    const response = await api.get<DistributionPlanStatistics>(
      '/Distribution/plan-distribution/DahboardStatistics',
    );
    return response.data;
  }

  async create(plan: DistributionPlanRequest): Promise<void> {
    await api.post('/Distribution/plan-distribution/savePlanDistribution', plan);
  }

  async update(id: number, plan: DistributionPlanRequest): Promise<void> {
    await api.put(`/Distribution/plan-distribution/updatePlanDistribution/${id}`, { id, ...plan });
  }

  async delete(id: number): Promise<void> {
    await api.delete(`/Distribution/plan-distribution/deletePlanDistribution/${id}`);
  }
}
