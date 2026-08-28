import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchDivisionStatusApi, fetchLeaderboardApi, claimDivisionRewardsApi } from '../api';
import { Trophy, Shield, Award, CheckCircle2, AlertCircle, RefreshCw, Star, Users, Flame } from 'lucide-react';

interface DivisionLadderScreenProps {
  token: string;
}

export function DivisionLadderScreen({ token }: DivisionLadderScreenProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'MY_DIVISION' | 'LEADERBOARD'>('MY_DIVISION');
  const [claimMsg, setClaimMsg] = useState<string | null>(null);

  const { data: statusData, isLoading: statusLoading } = useQuery({
    queryKey: ['division-status', token],
    queryFn: () => fetchDivisionStatusApi(token),
  });

  const { data: leaderboardData, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => fetchLeaderboardApi(),
  });

  const claimMutation = useMutation({
    mutationFn: () => claimDivisionRewardsApi(token),
    onSuccess: (data) => {
      setClaimMsg(data.message || 'Division rewards claimed!');
      queryClient.invalidateQueries({ queryKey: ['division-status'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  if (statusLoading) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono text-sm">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
        <span>Loading Division Rivals Ladder...</span>
      </div>
    );
  }

  const ranking = statusData?.ranking;
  const tier = statusData?.tier;
  const nextTier = statusData?.nextTier;
  const leaderboard = leaderboardData?.leaderboard || [];

  return (
    <div className="space-y-6">
      {/* Top Banner Navigation */}
      <div className="hud-panel rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
                Division Rivals & Ranked Ladder
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Compete in competitive seasonal divisions, earn ELO rating, and unlock weekly division reward packs!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('MY_DIVISION')}
              className={`px-4 py-1.5 font-sports font-bold text-xs rounded-lg transition uppercase tracking-wider ${
                activeTab === 'MY_DIVISION' ? 'bg-emerald-600 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              My Division
            </button>
            <button
              onClick={() => setActiveTab('LEADERBOARD')}
              className={`px-4 py-1.5 font-sports font-bold text-xs rounded-lg transition uppercase tracking-wider ${
                activeTab === 'LEADERBOARD' ? 'bg-emerald-600 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Top 100 Leaderboard
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'MY_DIVISION' ? (
        <div className="space-y-6">
          {/* Division Status Card */}
          <div className="hud-panel rounded-3xl p-6 shadow-2xl space-y-6 border border-emerald-500/30 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-sports font-bold rounded-full uppercase tracking-wider">
                  Current Rank: Division {tier?.division || 10}
                </span>
                <h3 className="text-2xl font-sports font-bold text-slate-100 uppercase">{tier?.name}</h3>
                <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                  <span>ELO Rating: <strong className="text-amber-400 font-mono-num">{ranking?.eloRating || 1000}</strong></span>
                  <span>Record: <strong className="text-emerald-400 font-mono-num">{ranking?.wins || 0}W</strong> - <strong className="text-slate-400 font-mono-num">{ranking?.draws || 0}D</strong> - <strong className="text-red-400 font-mono-num">{ranking?.losses || 0}L</strong></span>
                </div>
              </div>

              {/* Weekly Reward Box */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 text-xs font-mono min-w-[240px]">
                <div className="text-slate-500 text-[10px] uppercase font-bold flex items-center justify-between">
                  <span>Weekly Division Rewards</span>
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-amber-300 font-bold">+{(tier?.rewardCoins || 0).toLocaleString()} Coins</div>
                <div className="text-cyan-300 font-bold">+{(tier?.rewardGems || 0)} Gems</div>
                <div className="text-purple-300 font-bold">{tier?.rewardPackName || 'Division Rewards Pack'}</div>

                <button
                  onClick={() => claimMutation.mutate()}
                  disabled={claimMutation.isPending}
                  className="w-full mt-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Claim Weekly Rewards</span>
                </button>
              </div>
            </div>

            {claimMsg && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{claimMsg}</span>
              </div>
            )}

            {/* ELO Progress Bar */}
            {nextTier && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Progress to Next Tier ({nextTier.name})</span>
                  <span className="text-amber-400 font-mono-num">{ranking?.eloRating || 1000} / {nextTier.minElo} ELO</span>
                </div>
                <div className="w-full h-3 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 via-amber-500 to-amber-400 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(10, (((ranking?.eloRating || 1000) - (tier?.minElo || 0)) / Math.max(1, (nextTier.minElo - (tier?.minElo || 0)))) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Leaderboard Table */
        <div className="hud-panel rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="font-sports font-bold text-slate-200 text-sm uppercase flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              <span>Global Head Coach Leaderboard (Top 100)</span>
            </span>
          </div>

          <div className="space-y-2 font-mono text-xs">
            {leaderboard.map((entry: any) => (
              <div
                key={entry.userId + entry.rank}
                className={`p-3 rounded-xl border flex items-center justify-between transition ${
                  entry.rank === 1
                    ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                    : entry.rank === 2
                    ? 'bg-slate-900 border-slate-700 text-slate-200'
                    : entry.rank === 3
                    ? 'bg-amber-950/20 border-amber-800/40 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center font-sports font-bold text-xs text-amber-400">
                    #{entry.rank}
                  </div>
                  <div>
                    <div className="font-sports font-bold text-xs text-slate-100 uppercase">{entry.username}</div>
                    <div className="text-[10px] text-slate-400">Division {entry.division} • {entry.wins} Wins</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono-num font-bold text-amber-400 text-sm">{entry.eloRating} ELO</div>
                  <div className="text-[9px] text-emerald-400 uppercase font-sports">Master Rank</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
