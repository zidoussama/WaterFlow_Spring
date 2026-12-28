import { Injectable } from '@angular/core';
import api from './api.service';

export interface WaterMeasurement {
  id: number;
  volume: number;
  reservoirId: number;
  dateMesure: string;
}

export interface WaterMeasurementRequest {
  volume: number;
  reservoirId: number;
  dateMesure: string;
}

@Injectable({ providedIn: 'root' })
export class WaterMeasurementService {
  async getAll(): Promise<WaterMeasurement[]> {
    const response = await api.get<WaterMeasurement[]>('/Reservoirs/MesureNiveau/getAll');
    return response.data;
  }

  async getById(id: number): Promise<WaterMeasurement> {
    const response = await api.get<WaterMeasurement>(`/Reservoirs/MesureNiveau/${id}`);
    return response.data;
  }

  async create(measurement: WaterMeasurementRequest): Promise<void> {
    await api.post('/Reservoirs/MesureNiveau/create', measurement);
  }

  async update(id: number, measurement: WaterMeasurementRequest): Promise<void> {
    await api.put(`/Reservoirs/MesureNiveau/update/${id}`, { id, ...measurement });
  }

  async delete(id: number): Promise<void> {
    await api.delete(`/Reservoirs/MesureNiveau/delete/${id}`);
  }
}
