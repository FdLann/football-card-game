import {
  HealthResponse,
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  UserProfileResponse,
  PlayerCardDTO,
  ManagerMasterDTO,
  UserManagerDTO,
  SquadFormationsResponse,
  UserActiveSquadResponse,
  MatchResult,
  WalletLedgerDTO,
  MissionDTO,
  OpponentProfile,
} from '@game/shared-types';

const API_BASE_URL = 'http://localhost:4000/api';

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Login failed');
  }
  return res.json();
}

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Registration failed');
  }
  return res.json();
}

export async function fetchUserProfile(token: string): Promise<UserProfileResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch user profile');
  return res.json();
}

export async function fetchUserCollection(token: string): Promise<{ cards: PlayerCardDTO[] }> {
  const res = await fetch(`${API_BASE_URL}/players/my-cards`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch player collection');
  return res.json();
}

export async function pullGachaPackApi(token: string, packId: string, idempotencyKey: string) {
  const res = await fetch(`${API_BASE_URL}/gacha/pull`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ packType: packId, idempotencyKey }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Gacha pull failed');
  }
  return res.json();
}

export async function fetchFormationsApi(): Promise<SquadFormationsResponse> {
  const res = await fetch(`${API_BASE_URL}/squads/formations`);
  if (!res.ok) throw new Error('Failed to fetch formations');
  return res.json();
}

export async function fetchActiveSquadApi(token: string): Promise<UserActiveSquadResponse> {
  const res = await fetch(`${API_BASE_URL}/squads/active`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch active squad');
  return res.json();
}

export async function saveSquadApi(
  token: string,
  payload: { name?: string; formationId?: string; userManagerId?: string | null; positions: Array<{ userCardId: string; positionCode: string; slotIndex: number }> }
) {
  const res = await fetch(`${API_BASE_URL}/squads/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to save squad');
  }
  return res.json();
}

export async function fetchMasterManagers(token: string): Promise<{ masterManagers: ManagerMasterDTO[] }> {
  const res = await fetch(`${API_BASE_URL}/managers/master`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch master managers');
  return res.json();
}

export async function fetchUserManagers(token: string): Promise<{ userManagers: UserManagerDTO[] }> {
  const res = await fetch(`${API_BASE_URL}/managers/my-managers`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch user managers');
  return res.json();
}

export async function buyManagerApi(token: string, masterManagerId: string, currencyType: 'COIN' | 'GEM' = 'COIN') {
  const res = await fetch(`${API_BASE_URL}/managers/buy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ masterManagerId, currencyType }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to hire Head Coach');
  }
  return res.json();
}

export async function assignSquadManager(token: string, payload: { userManagerId: string | null; squadId?: string }) {
  const res = await fetch(`${API_BASE_URL}/squads/manager`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to assign manager');
  }
  return res.json();
}

export async function startMatchApi(token: string): Promise<MatchResult> {
  const res = await fetch(`${API_BASE_URL}/match/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to start match');
  }
  return res.json();
}

export async function fetchMatchHistoryApi(token: string): Promise<{ history: any[] }> {
  const res = await fetch(`${API_BASE_URL}/match/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch match history');
  return res.json();
}

export async function claimRewardApi(
  token: string,
  rewardSource: string,
  idempotencyKey: string
) {
  const res = await fetch(`${API_BASE_URL}/economy/claim-reward`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ rewardSource, idempotencyKey }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to claim reward');
  }
  return res.json();
}

export async function sellPlayerCardApi(token: string, userCardId: string, idempotencyKey: string) {
  const res = await fetch(`${API_BASE_URL}/economy/sell-player`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ userCardId, idempotencyKey }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to sell player card');
  }
  return res.json();
}

export async function fetchWalletLedgerApi(token: string): Promise<{ ledger: WalletLedgerDTO[] }> {
  const res = await fetch(`${API_BASE_URL}/economy/ledger`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch wallet ledger');
  return res.json();
}

export async function fetchMissionsApi(token: string): Promise<{ missions: MissionDTO[] }> {
  const res = await fetch(`${API_BASE_URL}/missions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch missions');
  return res.json();
}

export async function claimMissionRewardApi(token: string, missionId: string, idempotencyKey: string) {
  const res = await fetch(`${API_BASE_URL}/missions/claim`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ missionId, idempotencyKey }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to claim mission reward');
  }
  return res.json();
}

export async function fetchOpponentsApi(token: string): Promise<{ opponents: OpponentProfile[] }> {
  const res = await fetch(`${API_BASE_URL}/multiplayer/opponents`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch opponents');
  return res.json();
}

export async function challengeOpponentApi(token: string, targetUserId: string) {
  const res = await fetch(`${API_BASE_URL}/multiplayer/challenge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ targetUserId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to challenge opponent');
  }
  return res.json();
}

export async function fetchBattlePassApi(token: string) {
  const res = await fetch(`${API_BASE_URL}/monetization/battle-pass`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch Battle Pass data');
  return res.json();
}

export async function unlockPremiumBattlePassApi(token: string, idempotencyKey: string) {
  const res = await fetch(`${API_BASE_URL}/monetization/battle-pass/unlock-premium`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ idempotencyKey }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to unlock Premium Pass');
  }
  return res.json();
}

export async function claimBattlePassTierApi(
  token: string,
  tier: number,
  track: 'FREE' | 'PREMIUM',
  idempotencyKey: string
) {
  const res = await fetch(`${API_BASE_URL}/monetization/battle-pass/claim`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tier, track, idempotencyKey }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to claim tier reward');
  }
  return res.json();
}

export async function fetchCosmeticsApi(token: string) {
  const res = await fetch(`${API_BASE_URL}/monetization/cosmetics`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch cosmetics');
  return res.json();
}

// Division Rivals APIs
export async function fetchDivisionStatusApi(token: string) {
  const res = await fetch(`${API_BASE_URL}/division/status`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch division status');
  return res.json();
}

export async function fetchLeaderboardApi() {
  const res = await fetch(`${API_BASE_URL}/division/leaderboard`);
  if (!res.ok) throw new Error('Failed to fetch leaderboard');
  return res.json();
}

export async function claimDivisionRewardsApi(token: string) {
  const res = await fetch(`${API_BASE_URL}/division/claim-rewards`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to claim division rewards');
  }
  return res.json();
}

// P2P Transfer Market APIs
export async function fetchMarketListingsApi() {
  const res = await fetch(`${API_BASE_URL}/market/listings`);
  if (!res.ok) throw new Error('Failed to fetch market listings');
  return res.json();
}

export async function createMarketListingApi(token: string, payload: { userCardId: string; startPrice: number; buyNowPrice: number }) {
  const res = await fetch(`${API_BASE_URL}/market/list`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to list card on market');
  }
  return res.json();
}

export async function buyNowMarketListingApi(token: string, listingId: string) {
  const res = await fetch(`${API_BASE_URL}/market/buy-now`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ listingId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to buy card via Buy Now');
  }
  return res.json();
}

// Squad Building Challenges (SBC) APIs
export async function fetchSbcChallengesApi(token: string) {
  const res = await fetch(`${API_BASE_URL}/sbc/challenges`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch SBC challenges');
  return res.json();
}

export async function submitSbcChallengeApi(token: string, payload: { challengeId: string; userCardIds: string[] }) {
  const res = await fetch(`${API_BASE_URL}/sbc/submit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit SBC challenge');
  }
  return res.json();
}

// Player Training & Evolutions APIs
export async function trainPlayerCardApi(token: string, payload: { userCardId: string; statBoostType: string }) {
  const res = await fetch(`${API_BASE_URL}/players/train`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to train player card');
  }
  return res.json();
}

// Aliases for compatibility
export const loginApi = loginUser;
export const registerApi = registerUser;
export const fetchUserCards = fetchUserCollection;
export const fetchActiveSquad = fetchActiveSquadApi;
export const pullGachaApi = pullGachaPackApi;
