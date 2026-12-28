import { Injectable } from '@angular/core';
import api from './api.service';

export type RegionPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface RegionRecord {
  id: number;
  nom: string;
  superficieAgricole: number;
  besoinEau: number;
  priority: RegionPriority;
}

export interface RegionRequest {
  id?: number;
  nom: string;
  superficieAgricole: number;
  besoinEau: number;
  priority: RegionPriority;
}

export interface RegionPlanAllocation {
  region: number;
  volumeAttribue: number;
}

@Injectable({ providedIn: 'root' })
export class RegionService {
  async getAll(): Promise<RegionRecord[]> {
    const response = await api.get<RegionRecord[]>('/Distribution/regions/getAll');
    return response.data;
  }

  async getByPriority(priority: RegionPriority): Promise<RegionRecord[]> {
    const response = await api.get<RegionRecord[]>(`/Distribution/regions/getByPriority/${priority}`);
    return response.data;
  }

  async getById(id: number): Promise<RegionRecord> {
    const response = await api.get<RegionRecord>(`/Distribution/regions/getByRegionId/${id}`);
    return response.data;
  }

  async getByName(name: string): Promise<RegionRecord> {
    const response = await api.get<RegionRecord>(`/Distribution/regions/getByNom/${encodeURIComponent(name)}`);
    return response.data;
  }

  async getByAgriculturalArea(area: number): Promise<RegionRecord> {
    const response = await api.get<RegionRecord>(
      `/Distribution/regions/getBySuperficieAgricole/${encodeURIComponent(String(area))}`,
    );
    return response.data;
  }

  async getAllPlanAllocations(): Promise<RegionPlanAllocation[]> {
    const response = await api.get<RegionPlanAllocation[]>(
      '/Distribution/plan-distribution/getAllPlanDistribution',
    );
    return response.data;
  }

  async create(region: RegionRequest): Promise<void> {
    await api.post('/Distribution/regions/create', region);
  }

  async update(id: number, region: RegionRequest): Promise<void> {
    await api.put(`/Distribution/regions/update/${id}`, { id, ...region });
  }

  async delete(id: number): Promise<void> {
    await api.delete(`/Distribution/regions/delete/${id}`);
  }
}
