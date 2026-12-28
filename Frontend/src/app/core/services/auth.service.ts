import { Injectable } from '@angular/core';
import Cookies from 'js-cookie';
import api from './api.service';

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

interface LoginResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  async login(email: string, password: string): Promise<void> {
    const response = await api.post<LoginResponse>('/Auth/auth/login', { email, password });
    const { access_token: accessToken, expires_in: expiresIn } = response.data;

    if (!accessToken) {
      throw new Error('The authentication service did not return an access token.');
    }

    Cookies.set('token', accessToken, {
      path: '/',
      sameSite: 'Lax',
      secure: window.location.protocol === 'https:',
      ...(expiresIn > 0 ? { expires: expiresIn / 86400 } : {}),
    });
  }

  async register(request: RegisterRequest): Promise<void> {
    await api.post<string>('/Auth/auth/register', request);
  }
}
