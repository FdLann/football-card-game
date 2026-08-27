import { HealthResponseSchema, HealthResponse } from '@game/shared-types';
import { env } from './env';

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${env.VITE_API_URL}/health`);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
  return HealthResponseSchema.parse(data);
}
