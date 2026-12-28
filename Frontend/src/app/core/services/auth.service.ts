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
  refresh_expires_in: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  async login(email: string, password: string): Promise<void> {
    const response = await api.post<LoginResponse>('/Auth/auth/login', { email, password });
    const {
      access_token: accessToken,
      expires_in: expiresIn,
      refresh_token: refreshToken,
      refresh_expires_in: refreshExpiresIn,
    } = response.data;

    if (!accessToken) {
      throw new Error('The authentication service did not return an access token.');
    }
    if (!refreshToken) {
      throw new Error('The authentication service did not return a refresh token.');
    }

    const cookieOptions = {
      path: '/',
      sameSite: 'Lax' as const,
      secure: window.location.protocol === 'https:',
    };

    Cookies.set('token', accessToken, {
      ...cookieOptions,
      ...(expiresIn > 0 ? { expires: expiresIn / 86400 } : {}),
    });
    Cookies.set('refresh_token', refreshToken, {
      ...cookieOptions,
      ...(refreshExpiresIn > 0 ? { expires: refreshExpiresIn / 86400 } : {}),
    });
  }

  async register(request: RegisterRequest): Promise<void> {
    await api.post<string>('/Auth/auth/register', request);
  }
}
