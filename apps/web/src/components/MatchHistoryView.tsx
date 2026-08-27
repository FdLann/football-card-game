import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchMatchHistoryApi } from '../api';
import { Shield, Clock, Hash, CheckCircle2, Award, RefreshCw } from 'lucide-react';

interface MatchHistoryViewProps {
  token: string;
}

export function MatchHistoryView({ token }: MatchHistoryViewProps) {
  const { data, isLoading, refetch, isError, error } = useQuery({
    queryKey: ['matchHistory', token],
    queryFn: () => fetchMatchHistoryApi(token),
  });

  const history = data?.history || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-400" />
            <span>Match Audit History</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Persisted server match records with deterministic PRNG seeds for full auditability.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="p-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl transition text-xs flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh History</span>
        </button>
      </div>

      {isLoading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 text-xs">
          Loading match records from server...
        </div>
      ) : isError ? (
        <div className="bg-slate-900 border border-red-800/40 rounded-3xl p-6 text-center text-red-400 text-xs">
          {(error as any)?.message || 'Failed to load match history'}
        </div>
      ) : history.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-3">
          <Award className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-xs">No matches played yet. Start a match in the Interactive Match tab!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center font-mono text-sm font-bold text-slate-200">
                  {item.homeScore} - {item.awayScore}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-100">
                      Home Squad vs {item.isBotMatch ? 'AI Bot Rivals' : 'Opponent'}
                    </span>
                    <span className="px-2 py-0.5 text-[9px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full font-bold uppercase">
                      {item.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                    <span className="flex items-center gap-1 font-mono text-slate-500">
                      <Hash className="w-3 h-3 text-emerald-400" />
                      {item.seed}
                    </span>
                    <span>•</span>
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-bold ${
                    item.homeScore > item.awayScore
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                      : item.homeScore < item.awayScore
                      ? 'bg-red-500/10 border border-red-500/30 text-red-400'
                      : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                  }`}
                >
                  {item.homeScore > item.awayScore ? 'VICTORY' : item.homeScore < item.awayScore ? 'DEFEAT' : 'DRAW'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
