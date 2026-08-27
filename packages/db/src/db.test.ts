import { describe, it, expect } from 'vitest';
import { dummyHealthCheck } from './schema/dummy.js';

describe('packages/db schema', () => {
  it('should define dummyHealthCheck table', () => {
    expect(dummyHealthCheck).toBeDefined();
  });
});
