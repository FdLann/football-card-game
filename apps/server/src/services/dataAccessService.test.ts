import { describe, it, expect } from 'vitest';
import { DataAccessService } from './dataAccessService.js';
import { schema } from '@game/db';

describe('DataAccessService', () => {
  it('should instantiate DataAccessService correctly', () => {
    const mockDb = {} as any;
    const service = new DataAccessService(mockDb);
    expect(service).toBeDefined();
  });

  it('should verify all 10 schema entities from @game/db', () => {
    expect(schema.users).toBeDefined();
    expect(schema.playerCardsMaster).toBeDefined();
    expect(schema.userCards).toBeDefined();
    expect(schema.managersMaster).toBeDefined();
    expect(schema.userManagers).toBeDefined();
    expect(schema.squads).toBeDefined();
    expect(schema.squadPositions).toBeDefined();
    expect(schema.userWallets).toBeDefined();
    expect(schema.walletLedger).toBeDefined();
    expect(schema.userPlayerShards).toBeDefined();
    expect(schema.matchHistory).toBeDefined();
  });
});
