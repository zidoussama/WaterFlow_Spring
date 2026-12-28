import { Injectable } from '@angular/core';
import api from './api.service';

export interface ReservoirRecord {
  id: number;
  nom: string;
  localisation: string;
  capacite: number;
  niveauActuel: number;
  statut: string;
}

export interface ReservoirRequest {
  id?: number;
  nom: string;
  localisation: string;
  capacite: number;
  niveauActuel: number;
  statut: string;
}

export interface ReservoirStatistics {
  countCritique: number;
  nbReservoirs: number;
  totalCapacity: number;
  totalCurrentLevel: number;
}

export interface ReservoirMeasurementRequest {
  volume: number;
  reservoirId: number;
  dateMesure: string;
}

@Injectable({ providedIn: 'root' })
export class ReservoirService {
  async getAll(): Promise<ReservoirRecord[]> {
    const response = await api.get<ReservoirRecord[]>('/Reservoirs/reservoirs/all');
    return response.data;
  }

  async getById(id: number): Promise<ReservoirRecord> {
    const response = await api.get<ReservoirRecord>(`/Reservoirs/reservoirs/${id}`);
    return response.data;
  }

  async getByName(name: string): Promise<ReservoirRecord> {
    const response = await api.get<ReservoirRecord>(`/Reservoirs/reservoirs/nom/${encodeURIComponent(name)}`);
    return response.data;
  }

  async getByStatus(status: string): Promise<ReservoirRecord[]> {
    const response = await api.get<ReservoirRecord[]>(`/Reservoirs/reservoirs/statut/${status}`);
    return response.data;
  }

  async getStatistics(): Promise<ReservoirStatistics> {
    const response = await api.get<ReservoirStatistics>('/Reservoirs/reservoirs/statuts');
    return response.data;
  }

  async create(reservoir: ReservoirRequest): Promise<void> {
    await api.post('/Reservoirs/reservoirs/add', reservoir);
  }

  async update(id: number, reservoir: ReservoirRequest): Promise<void> {
    await api.put(`/Reservoirs/reservoirs/update/${id}`, reservoir);
  }

  async delete(id: number): Promise<void> {
    await api.delete(`/Reservoirs/reservoirs/delete/${id}`);
  }

  async createMeasurement(measurement: ReservoirMeasurementRequest): Promise<void> {
    await api.post('/Reservoirs/MesureNiveau/create', measurement);
  }
}
