import {
  HealthResponseSchema,
  HealthResponse,
  UserProfileResponseSchema,
  UserProfileResponse,
  AuthResponseSchema,
  AuthResponse,
  RegisterRequest,
  LoginRequest,
  PlayerCardDTO,
} from '@game/shared-types';
import { env } from './env';

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${env.VITE_API_URL}/health`);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
  return HealthResponseSchema.parse(data);
}

export async function registerApi(payload: RegisterRequest): Promise<AuthResponse> {
  const response = await fetch(`${env.VITE_API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Registration failed');
  }
  return AuthResponseSchema.parse(data);
}

export async function loginApi(payload: LoginRequest): Promise<AuthResponse> {
  const response = await fetch(`${env.VITE_API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }
  return AuthResponseSchema.parse(data);
}

export async function fetchUserProfile(token: string): Promise<UserProfileResponse> {
  const response = await fetch(`${env.VITE_API_URL}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch user profile');
  }
  return UserProfileResponseSchema.parse(data);
}

export async function fetchUserCards(token: string) {
  const response = await fetch(`${env.VITE_API_URL}/api/players/my-cards`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch player cards');
  }
  return data as {
    cards: PlayerCardDTO[];
    totalCards: number;
    uniqueCards: number;
    duplicateCount: number;
  };
}
