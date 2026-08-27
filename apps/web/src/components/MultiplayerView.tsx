import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchOpponentsApi, challengeOpponentApi } from '../api';
import { OpponentProfile } from '@game/shared-types';
import {
  Swords,
  Shield,
  UserCheck,
  RefreshCw,
  Award,
  Zap,
  CheckCircle2,
  AlertCircle,
  Hash,
  X,
  Play,
} from 'lucide-react';

interface MultiplayerViewProps {
  token: string;
}

export function MultiplayerView({ token }: MultiplayerViewProps) {
  const queryClient = useQueryClient();
  const [challengeResult, setChallengeResult] = useState<any | null>(null);

  const { data, isLoading, refetch, isError, error } = useQuery({
    queryKey: ['opponents', token],
    queryFn: () => fetchOpponentsApi(token),
  });

  const opponents: OpponentProfile[] = data?.opponents || [];

  const challengeMutation = useMutation({
    mutationFn: (targetUserId: string) => challengeOpponentApi(token, targetUserId),
    onSuccess: (data) => {
      setChallengeResult(data);
      queryClient.invalidateQueries({ queryKey: ['matchHistory'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-red-600 rounded-2xl flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-950">
            <Swords className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-100">Async Multiplayer PvP Challenges</h2>
            <p className="text-xs text-slate-400 mt-1">
              Challenge other real Head Coaches. Matches are executed server-side against an instant squad snapshot!
            </p>
          </div>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition text-xs flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Opponents</span>
        </button>
      </div>

      {challengeMutation.isError && (
        <div className="p-4 bg-red-950/40 border border-red-800/40 rounded-2xl flex items-center gap-3 text-xs text-red-300">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <span>{(challengeMutation.error as any)?.message || 'Challenge failed'}</span>
        </div>
      )}

      {/* Opponents Grid */}
      {isLoading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-xs text-slate-400">
          Searching for active Head Coaches in league database...
        </div>
      ) : isError ? (
        <div className="bg-slate-900 border border-red-800/40 rounded-3xl p-6 text-center text-red-400 text-xs">
          {(error as any)?.message || 'Failed to fetch opponents'}
        </div>
      ) : opponents.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-2">
          <UserCheck className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-xs font-semibold">No other registered Head Coaches found in league yet.</p>
          <p className="text-[11px] text-slate-500">Register a 2nd user account in another browser window to test PvP!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opponents.map((opp) => (
            <div
              key={opp.id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 relative overflow-hidden"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-red-600 rounded-2xl flex items-center justify-center text-slate-950 font-black text-lg shadow-md">
                  {opp.username[0].toUpperCase()}
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-100">{opp.username}</h4>
                  <p className="text-xs text-emerald-400 font-semibold">{opp.teamName}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono block">Team Rating</span>
                  <span className="font-extrabold text-amber-400">{opp.teamOvr} OVR</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono block">Formation</span>
                  <span className="font-extrabold text-slate-200">{opp.formationId}</span>
                </div>
              </div>

              <button
                onClick={() => challengeMutation.mutate(opp.id)}
                disabled={challengeMutation.isPending}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-slate-950 font-black rounded-2xl shadow-lg shadow-amber-500/20 transition text-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {challengeMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing Challenge...</span>
                  </>
                ) : (
                  <>
                    <Swords className="w-4 h-4" />
                    <span>Challenge Head Coach</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Challenge Result Modal */}
      {challengeResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-amber-500/30 rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6 relative overflow-hidden text-center">
            <button
              onClick={() => setChallengeResult(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-xl"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-red-600 rounded-3xl flex items-center justify-center mx-auto text-slate-950 font-black shadow-xl">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-black text-slate-100">ASYNC MULTIPLAYER MATCH RESULT</h3>
              <p className="text-xs text-slate-400 mt-1">
                Versus Opponent: <span className="text-amber-400 font-bold">{challengeResult.opponentName}</span>
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl flex items-center justify-around font-mono">
              <div className="text-center">
                <span className="text-[10px] text-slate-500 block uppercase">You</span>
                <span className="text-3xl font-black text-emerald-400">{challengeResult.homeScore}</span>
              </div>
              <div className="text-xl font-black text-slate-600">VS</div>
              <div className="text-center">
                <span className="text-[10px] text-slate-500 block uppercase">{challengeResult.opponentName}</span>
                <span className="text-3xl font-black text-cyan-400">{challengeResult.awayScore}</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-center gap-2 font-mono">
              <Hash className="w-3.5 h-3.5 text-emerald-400" />
              <span>Snapshot Seed:</span>
              <span className="text-emerald-400 font-bold">{challengeResult.seed}</span>
            </div>

            <button
              onClick={() => setChallengeResult(null)}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl transition text-xs"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
