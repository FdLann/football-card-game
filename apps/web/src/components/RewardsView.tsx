import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { claimRewardApi, fetchWalletLedgerApi } from '../api';
import {
  Gift,
  Coins,
  Gem,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  Sparkles,
  Award,
  Hash,
  Database,
} from 'lucide-react';

interface RewardsViewProps {
  token: string;
}

export function RewardsView({ token }: RewardsViewProps) {
  const queryClient = useQueryClient();
  const [claimStatus, setClaimStatus] = useState<string | null>(null);

  // Fetch Transaction Ledger
  const { data: ledgerData, isLoading: isLedgerLoading, refetch: refetchLedger } = useQuery({
    queryKey: ['wallet-ledger', token],
    queryFn: () => fetchWalletLedgerApi(token),
  });

  const ledgerList = ledgerData?.ledger || [];

  // Claim Reward Mutation
  const claimMutation = useMutation({
    mutationFn: (rewardSource: string) => {
      const idempotencyKey = `claim_${rewardSource}_${Date.now()}`;
      return claimRewardApi(token, rewardSource, idempotencyKey);
    },
    onSuccess: (data) => {
      setClaimStatus(data.message);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-ledger'] });
    },
  });

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-950">
            <Gift className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-100">Server-Side Economy & Rewards</h2>
            <p className="text-xs text-slate-400 mt-1">
              All currency changes are verified server-side and recorded in the ACID transaction ledger.
            </p>
          </div>
        </div>

        <button
          onClick={() => refetchLedger()}
          disabled={isLedgerLoading}
          className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition text-xs flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isLedgerLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Ledger</span>
        </button>
      </div>

      {claimStatus && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{claimStatus}</span>
        </div>
      )}

      {/* Claimable Rewards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Daily Login Reward */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="px-2.5 py-1 text-[9px] bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-full font-black uppercase tracking-wider">
              Daily Bonus
            </span>
            <h3 className="text-base font-black text-slate-100">Daily Login Reward</h3>
            <p className="text-xs text-slate-400">Head coach daily attendance bonus.</p>
          </div>

          <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs font-bold">
            <div className="flex items-center gap-1 text-amber-400">
              <Coins className="w-4 h-4" />
              <span>+500 Coins</span>
            </div>
            <div className="flex items-center gap-1 text-cyan-400">
              <Gem className="w-4 h-4" />
              <span>+20 Gems</span>
            </div>
          </div>

          <button
            onClick={() => claimMutation.mutate('DAILY_LOGIN')}
            disabled={claimMutation.isPending}
            className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-black rounded-2xl shadow-lg shadow-amber-500/20 transition text-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>Claim Daily Reward</span>
          </button>
        </div>

        {/* Mission Reward */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="px-2.5 py-1 text-[9px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full font-black uppercase tracking-wider">
              Mission Pass
            </span>
            <h3 className="text-base font-black text-slate-100">Tactical Mission</h3>
            <p className="text-xs text-slate-400">Complete 1 squad tactics setup.</p>
          </div>

          <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs font-bold">
            <div className="flex items-center gap-1 text-amber-400">
              <Coins className="w-4 h-4" />
              <span>+250 Coins</span>
            </div>
            <div className="flex items-center gap-1 text-cyan-400">
              <Gem className="w-4 h-4" />
              <span>+10 Gems</span>
            </div>
          </div>

          <button
            onClick={() => claimMutation.mutate('MISSION_COMPLETED')}
            disabled={claimMutation.isPending}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black rounded-2xl shadow-lg shadow-emerald-500/20 transition text-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Award className="w-4 h-4" />
            <span>Claim Mission Reward</span>
          </button>
        </div>

        {/* Battle Pass Reward */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="px-2.5 py-1 text-[9px] bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full font-black uppercase tracking-wider">
              Battle Pass
            </span>
            <h3 className="text-base font-black text-slate-100">Season Pass Tier 1</h3>
            <p className="text-xs text-slate-400">Free season pass milestone.</p>
          </div>

          <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs font-bold">
            <div className="flex items-center gap-1 text-amber-400">
              <Coins className="w-4 h-4" />
              <span>+750 Coins</span>
            </div>
            <div className="flex items-center gap-1 text-cyan-400">
              <Gem className="w-4 h-4" />
              <span>+30 Gems</span>
            </div>
          </div>

          <button
            onClick={() => claimMutation.mutate('FREE_BATTLE_PASS')}
            disabled={claimMutation.isPending}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black rounded-2xl shadow-lg shadow-cyan-500/20 transition text-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Gift className="w-4 h-4" />
            <span>Claim Season Pass</span>
          </button>
        </div>
      </div>

      {/* Transaction Ledger Audit History Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
            <Database className="w-5 h-5 text-amber-400" />
            <span>Wallet Transaction Ledger Audit</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono">ACID Log</span>
        </div>

        {ledgerList.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">No transaction ledger entries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase font-mono">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Reason / Source</th>
                  <th className="py-3 px-4">Currency</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Idempotency Key</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {ledgerList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-950/40 transition">
                    <td className="py-3 px-4 text-slate-500">{item.id.slice(0, 8)}...</td>
                    <td className="py-3 px-4 font-bold text-slate-200">{item.reason}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.currencyType === 'COIN' ? 'bg-amber-500/10 text-amber-400' : 'bg-cyan-500/10 text-cyan-400'
                        }`}
                      >
                        {item.currencyType}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-black text-emerald-400">+{item.amount}</td>
                    <td className="py-3 px-4 text-slate-500 text-[10px] truncate max-w-[150px]">
                      {item.idempotencyKey || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{new Date(item.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
