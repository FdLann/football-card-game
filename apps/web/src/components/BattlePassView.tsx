import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchBattlePassApi,
  unlockPremiumBattlePassApi,
  claimBattlePassTierApi,
  fetchCosmeticsApi,
} from '../api';
import { BattlePassTier } from '@game/game-config';
import {
  ShieldCheck,
  Crown,
  Sparkles,
  Coins,
  Gem,
  CheckCircle2,
  Lock,
  Palette,
  RefreshCw,
  Gift,
  HelpCircle,
} from 'lucide-react';

interface BattlePassViewProps {
  token: string;
}

export function BattlePassView({ token }: BattlePassViewProps) {
  const queryClient = useQueryClient();
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const { data: bpData, isLoading: isBpLoading } = useQuery({
    queryKey: ['battle-pass', token],
    queryFn: () => fetchBattlePassApi(token),
  });

  const { data: cosmeticsData } = useQuery({
    queryKey: ['cosmetics', token],
    queryFn: () => fetchCosmeticsApi(token),
  });

  const unlockMutation = useMutation({
    mutationFn: () => unlockPremiumBattlePassApi(token, `unlock_${Date.now()}`),
    onSuccess: (data) => {
      setToastMsg(data.message);
      queryClient.invalidateQueries({ queryKey: ['battle-pass'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const claimMutation = useMutation({
    mutationFn: ({ tier, track }: { tier: number; track: 'FREE' | 'PREMIUM' }) => {
      const idempotencyKey = `bp_claim_t${tier}_${track.toLowerCase()}_${Date.now()}`;
      return claimBattlePassTierApi(token, tier, track, idempotencyKey);
    },
    onSuccess: (data) => {
      setToastMsg(data.message);
      queryClient.invalidateQueries({ queryKey: ['battle-pass'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const tiers: BattlePassTier[] = bpData?.tiers || [];
  const isPremiumUnlocked = bpData?.isPremiumUnlocked || false;
  const claimedFreeTiers: number[] = bpData?.claimedFreeTiers || [];
  const claimedPremiumTiers: number[] = bpData?.claimedPremiumTiers || [];

  return (
    <div className="space-y-6">
      {/* Monetization Ethics Header */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-950">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-100">Battle Pass & Cosmetics Entitlements</h2>
                <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold rounded-full text-[10px] uppercase flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>100% Zero P2W Guarantee</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Cosmetics are strictly visual. They DO NOT alter player ratings, stats, chemistry, or match simulation odds!
              </p>
            </div>
          </div>

          {!isPremiumUnlocked ? (
            <button
              onClick={() => unlockMutation.mutate()}
              disabled={unlockMutation.isPending}
              className="px-5 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black rounded-2xl shadow-lg shadow-amber-500/20 transition text-xs flex items-center gap-2"
            >
              <Crown className="w-4 h-4" />
              <span>Unlock Premium Track (100 Gems)</span>
            </button>
          ) : (
            <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-black rounded-2xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>Premium Pass Unlocked</span>
            </div>
          )}
        </div>
      </div>

      {toastMsg && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Battle Pass Track Grid */}
      {isBpLoading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-xs text-slate-400">
          Loading Battle Pass Tiers & Entitlements...
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Gift className="w-4 h-4 text-cyan-400" />
            <span>Season 1 Pass Rewards</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {tiers.map((t: BattlePassTier) => {
              const isFreeClaimed = claimedFreeTiers.includes(t.tier);
              const isPremiumClaimed = claimedPremiumTiers.includes(t.tier);

              return (
                <div
                  key={t.tier}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-black text-slate-100 font-mono">TIER {t.tier}</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Season Track</span>
                  </div>

                  {/* Free Track Box */}
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Free Track</span>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-amber-400 flex items-center gap-1">
                        {t.freeReward.type === 'COINS' ? <Coins className="w-3.5 h-3.5" /> : <Gem className="w-3.5 h-3.5 text-cyan-400" />}
                        +{t.freeReward.amount} {t.freeReward.type}
                      </span>
                    </div>

                    <button
                      onClick={() => claimMutation.mutate({ tier: t.tier, track: 'FREE' })}
                      disabled={isFreeClaimed || claimMutation.isPending}
                      className={`w-full py-2 rounded-xl font-bold text-xs transition ${
                        isFreeClaimed
                          ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black'
                      }`}
                    >
                      {isFreeClaimed ? 'Claimed' : 'Claim Free'}
                    </button>
                  </div>

                  {/* Premium Track Box */}
                  <div className="bg-slate-950 p-3 rounded-2xl border border-amber-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Premium Track</span>
                      {!isPremiumUnlocked && <Lock className="w-3 h-3 text-slate-500" />}
                    </div>

                    <div className="text-xs font-extrabold text-slate-200 truncate">
                      {t.premiumReward.name}
                    </div>

                    <button
                      onClick={() => claimMutation.mutate({ tier: t.tier, track: 'PREMIUM' })}
                      disabled={!isPremiumUnlocked || isPremiumClaimed || claimMutation.isPending}
                      className={`w-full py-2 rounded-xl font-bold text-xs transition ${
                        isPremiumClaimed
                          ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                          : !isPremiumUnlocked
                          ? 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black'
                      }`}
                    >
                      {isPremiumClaimed ? 'Claimed' : !isPremiumUnlocked ? 'Locked' : 'Claim Cosmetic'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cosmetics Locker Showcase */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-black text-slate-100">Cosmetics Locker Catalogue</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(cosmeticsData?.cosmetics || []).map((c: any) => (
            <div key={c.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="w-full h-8 rounded-xl flex items-center justify-center font-bold text-xs text-slate-950 shadow-inner" style={{ backgroundColor: c.previewColor }}>
                {c.category}
              </div>
              <h4 className="text-xs font-black text-slate-200">{c.name}</h4>
              <p className="text-[11px] text-slate-500 line-clamp-2">{c.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
