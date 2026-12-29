import { Injectable } from '@angular/core';
import api from './api.service';
import { storeTokens, TokenResponse } from './auth-tokens';

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  async login(email: string, password: string): Promise<void> {
    const response = await api.post<TokenResponse>('/Auth/auth/login', { email, password });
    storeTokens(response.data);
  }

  async register(request: RegisterRequest): Promise<void> {
    await api.post<string>('/Auth/auth/register', request);
  }
}
