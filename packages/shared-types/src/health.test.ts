import { describe, it, expect } from 'vitest';
import { HealthResponseSchema } from './health.js';

describe('HealthResponseSchema', () => {
  it('should validate a valid health response', () => {
    const validData = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'apps/server',
      database: {
        connected: true,
        message: 'Database connection successful',
      },
    };

    const parsed = HealthResponseSchema.parse(validData);
    expect(parsed.status).toBe('ok');
    expect(parsed.database.connected).toBe(true);
  });

  it('should reject invalid health response', () => {
    const invalidData = {
      status: 'invalid_status',
      timestamp: 'now',
    };

    expect(() => HealthResponseSchema.parse(invalidData)).toThrow();
  });
});
