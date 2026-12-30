import axios from 'axios';
import Cookies from 'js-cookie';
import { environment } from '../../../environments/environment';

export interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  refresh_expires_in: number;
}

let refreshRequest: Promise<string> | null = null;

export function hasAuthSession(): boolean {
  return Boolean(Cookies.get('token') || Cookies.get('refresh_token'));
}

export function getRefreshToken(): string | null {
  return Cookies.get('refresh_token') ?? null;
}

export function hasRole(role: string): boolean {
  const payload = getTokenPayload(Cookies.get('token') ?? '');
  const realmAccess = payload?.['realm_access'];
  if (typeof realmAccess !== 'object' || realmAccess === null || !('roles' in realmAccess)) {
    return false;
  }

  const roles = realmAccess.roles;
  return Array.isArray(roles) && roles.includes(role);
}

export function storeTokens(tokens: TokenResponse): void {
  if (!tokens.access_token || !tokens.refresh_token) {
    throw new Error('The authentication service did not return both tokens.');
  }

  const cookieOptions = {
    path: '/',
    sameSite: 'Lax' as const,
    secure: window.location.protocol === 'https:',
  };

  Cookies.set('token', tokens.access_token, {
    ...cookieOptions,
    ...(tokens.expires_in > 0 ? { expires: tokens.expires_in / 86400 } : {}),
  });
  Cookies.set('refresh_token', tokens.refresh_token, {
    ...cookieOptions,
    ...(tokens.refresh_expires_in > 0 ? { expires: tokens.refresh_expires_in / 86400 } : {}),
  });
}

export async function getAccessTokenForRequest(): Promise<string | null> {
  const accessToken = Cookies.get('token');
  const refreshToken = Cookies.get('refresh_token');
  if (!refreshToken) return accessToken ?? null;

  const expiresAt = accessToken ? getTokenExpiration(accessToken) : null;
  if (accessToken && expiresAt && expiresAt * 1000 > Date.now() + 60_000) {
    return accessToken;
  }

  return refreshAccessToken();
}

function refreshAccessToken(): Promise<string> {
  if (refreshRequest) return refreshRequest;

  const refreshToken = Cookies.get('refresh_token');
  if (!refreshToken) return Promise.reject(new Error('No refresh token is available.'));

  refreshRequest = axios
    .post<TokenResponse>(
      `${environment.apiUrl}/Auth/auth/refresh`,
      { refreshToken },
      { headers: { 'Content-Type': 'application/json' } },
    )
    .then(({ data }) => {
      storeTokens(data);
      return data.access_token;
    })
    .catch((error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        clearTokens();
        window.location.assign('/login');
      }
      throw error;
    })
    .finally(() => {
      refreshRequest = null;
    });

  return refreshRequest;
}

function getTokenExpiration(token: string): number | null {
  const payload = getTokenPayload(token);
  if (payload && 'exp' in payload) {
    const expiration = payload['exp'];
    return typeof expiration === 'number' ? expiration : null;
  }

  return null;
}

function getTokenPayload(token: string): Record<string, unknown> | null {
  const encodedPayload = token.split('.')[1];
  if (!encodedPayload) return null;

  try {
    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const payload: unknown = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
    return typeof payload === 'object' && payload !== null && !Array.isArray(payload)
      ? payload as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

export function clearTokens(): void {
  Cookies.remove('token', { path: '/' });
  Cookies.remove('refresh_token', { path: '/' });
}
