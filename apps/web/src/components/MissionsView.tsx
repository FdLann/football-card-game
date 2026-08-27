import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchMissionsApi, claimMissionRewardApi } from '../api';
import { MissionDTO, MissionCategory } from '@game/shared-types';
import {
  Trophy,
  Calendar,
  Award,
  CheckCircle2,
  Coins,
  Gem,
  RefreshCw,
  Sparkles,
  Target,
  Gift,
} from 'lucide-react';

interface MissionsViewProps {
  token: string;
}

export function MissionsView({ token }: MissionsViewProps) {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<MissionCategory | 'ALL'>('ALL');
  const [claimMsg, setClaimMsg] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['missions', token],
    queryFn: () => fetchMissionsApi(token),
  });

  const missions: MissionDTO[] = data?.missions || [];

  const filteredMissions = missions.filter((m) => {
    if (selectedCategory === 'ALL') return true;
    return m.category === selectedCategory;
  });

  const claimMutation = useMutation({
    mutationFn: (missionId: string) => {
      const idempotencyKey = `claim_m_${missionId}_${Date.now()}`;
      return claimMissionRewardApi(token, missionId, idempotencyKey);
    },
    onSuccess: (data) => {
      setClaimMsg(data.message);
      queryClient.invalidateQueries({ queryKey: ['missions'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-ledger'] });
    },
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-700 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-emerald-950">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-100">Data-Driven Missions & Achievements</h2>
            <p className="text-xs text-slate-400 mt-1">
              Progress is computed 100% server-side from gameplay logs. Client input cannot tamper with progress!
            </p>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'DAILY', 'WEEKLY', 'ACHIEVEMENT'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                selectedCategory === cat
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-sm'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl hover:bg-slate-800 transition"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {claimMsg && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{claimMsg}</span>
        </div>
      )}

      {/* Missions Grid */}
      {isLoading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-xs text-slate-400">
          Loading missions and progress from server...
        </div>
      ) : filteredMissions.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-xs text-slate-400">
          No missions available in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMissions.map((m) => {
            const pct = Math.min(100, Math.round((m.currentProgress / m.targetCount) * 100));

            return (
              <div
                key={m.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between space-y-4 relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                          m.category === 'DAILY'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : m.category === 'WEEKLY'
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                            : 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                        }`}
                      >
                        {m.category}
                      </span>
                      <h4 className="text-sm font-black text-slate-100">{m.title}</h4>
                    </div>
                    <p className="text-xs text-slate-400">{m.description}</p>
                  </div>

                  {/* Rewards Badge */}
                  <div className="flex items-center gap-2 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 text-[11px] font-bold">
                    <div className="flex items-center gap-1 text-amber-400">
                      <Coins className="w-3.5 h-3.5" />
                      <span>+{m.rewardCoins}</span>
                    </div>
                    {m.rewardGems > 0 && (
                      <div className="flex items-center gap-1 text-cyan-400">
                        <Gem className="w-3.5 h-3.5" />
                        <span>+{m.rewardGems}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar & Server Claim */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Progress:</span>
                    <span className="text-slate-200 font-bold">
                      {m.currentProgress} / {m.targetCount}
                    </span>
                  </div>

                  <div className="w-full bg-slate-950 border border-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        m.isCompleted ? 'bg-emerald-500' : 'bg-emerald-600/60'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="pt-2">
                    {m.isClaimed ? (
                      <div className="w-full py-2 bg-slate-950 border border-slate-800 text-slate-500 font-bold rounded-xl text-center text-xs flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Reward Claimed</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => claimMutation.mutate(m.id)}
                        disabled={!m.isCompleted || claimMutation.isPending}
                        className={`w-full py-2.5 rounded-xl font-black text-xs transition flex items-center justify-center gap-2 ${
                          m.isCompleted
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                            : 'bg-slate-950 border border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{m.isCompleted ? 'Claim Reward' : 'In Progress'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
