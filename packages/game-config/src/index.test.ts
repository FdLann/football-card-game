import { describe, it, expect } from 'vitest';
import { GAME_CONFIG } from './index.js';

describe('GAME_CONFIG', () => {
  it('should export skeleton version', () => {
    expect(GAME_CONFIG.version).toBe('0.5.0');
  });
});
