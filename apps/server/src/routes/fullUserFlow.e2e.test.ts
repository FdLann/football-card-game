import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildServer } from '../server.js';
import { ServerEnv } from '../env.js';

describe('Full User Loop End-to-End Integration Test Suite', () => {
  const testEnv: ServerEnv = {
    PORT: 4000,
    HOST: '127.0.0.1',
    NODE_ENV: 'test',
    CORS_ORIGIN: 'http://localhost:5173',
    SUPABASE_URL: 'https://test.supabase.co',
  };

  const app = buildServer(testEnv);

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('Full E2E Loop: Authentication -> Gacha Pull -> Active Squad Saving -> Match Engine Simulation -> Claim Reward -> Wallet Audit', async () => {
    const token = 'Bearer test_mock_jwt_123';

    // Step 1: Fetch User Profile & Initial Wallet Balance
    const profileRes = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { Authorization: token },
    });
    expect(profileRes.statusCode).toBe(200);
    const profileData = JSON.parse(profileRes.body);
    expect(profileData.id).toBeDefined();
    expect(profileData.email).toBeDefined();
    expect(profileData.wallet).toBeDefined();

    // Step 2: Open Gacha Pack from Store
    const gachaRes = await app.inject({
      method: 'POST',
      url: '/api/gacha/pull',
      headers: { Authorization: token },
      payload: {
        packType: 'BASIC_PACK',
        idempotencyKey: `e2e_gacha_pull_${Date.now()}`,
      },
    });
    expect(gachaRes.statusCode).toBe(200);
    const gachaData = JSON.parse(gachaRes.body);
    expect(gachaData.card).toBeDefined();
    expect(gachaData.success).toBe(true);

    // Step 3: Fetch Formations & Save Active Lineup
    const formRes = await app.inject({
      method: 'GET',
      url: '/api/squads/formations',
    });
    expect(formRes.statusCode).toBe(200);

    const saveSquadRes = await app.inject({
      method: 'POST',
      url: '/api/squads/save',
      headers: { Authorization: token },
      payload: {
        name: 'E2E Victory Squad',
        formationId: '4-3-3',
        positions: [
          { userCardId: '11111111-1111-1111-1111-111111111111', positionCode: 'GK', slotIndex: 0 },
        ],
      },
    });
    expect(saveSquadRes.statusCode).toBe(200);

    // Step 4: Execute Seeded Match Engine Simulation
    const matchRes = await app.inject({
      method: 'POST',
      url: '/api/match/start',
      headers: { Authorization: token },
    });
    expect(matchRes.statusCode).toBe(200);
    const matchData = JSON.parse(matchRes.body);
    expect(matchData.seed).toBeDefined();
    expect(matchData.eventLogs.length).toBe(90);

    // Step 5: Claim Daily Mission Reward Server-Side
    const claimRes = await app.inject({
      method: 'POST',
      url: '/api/missions/claim',
      headers: { Authorization: token },
      payload: {
        missionId: 'dm_play_match',
        idempotencyKey: `e2e_claim_mission_${Date.now()}`,
      },
    });
    expect(claimRes.statusCode).toBe(200);

    // Step 6: Verify Transaction Ledger Audit Trail
    const ledgerRes = await app.inject({
      method: 'GET',
      url: '/api/economy/ledger',
      headers: { Authorization: token },
    });
    expect(ledgerRes.statusCode).toBe(200);
    const ledgerData = JSON.parse(ledgerRes.body);
    expect(Array.isArray(ledgerData.ledger)).toBe(true);
  });
});
