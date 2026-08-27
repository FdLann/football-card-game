import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchSbcChallengesApi, submitSbcChallengeApi, fetchUserCards } from '../api';
import { PlayerCardDTO } from '@game/shared-types';
import { Layers, CheckCircle2, AlertCircle, RefreshCw, X, Coins, Gem, Gift, Sparkles, Award } from 'lucide-react';

interface SbcScreenProps {
  token: string;
}

export function SbcScreen({ token }: SbcScreenProps) {
  const queryClient = useQueryClient();
  const [activeChallenge, setActiveChallenge] = useState<any | null>(null);
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [sbcMsg, setSbcMsg] = useState<string | null>(null);
  const [sbcError, setSbcError] = useState<string | null>(null);

  const { data: challengesData, isLoading: isChallengesLoading } = useQuery({
    queryKey: ['sbc-challenges', token],
    queryFn: () => fetchSbcChallengesApi(token),
  });

  const { data: cardsData } = useQuery({
    queryKey: ['my-cards', token],
    queryFn: () => fetchUserCards(token),
  });

  const challenges = challengesData?.challenges || [];
  const userCards = cardsData?.cards || [];

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!activeChallenge) return;
      setSbcError(null);
      setSbcMsg(null);
      return submitSbcChallengeApi(token, {
        challengeId: activeChallenge.id,
        userCardIds: selectedCardIds,
      });
    },
    onSuccess: (data) => {
      setSbcMsg(data.message || 'SBC Challenge completed!');
      setActiveChallenge(null);
      setSelectedCardIds([]);
      queryClient.invalidateQueries({ queryKey: ['sbc-challenges'] });
      queryClient.invalidateQueries({ queryKey: ['my-cards'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (err: any) => {
      setSbcError(err.message || 'Failed to submit SBC challenge');
    },
  });

  const toggleSelectCard = (instanceId: string) => {
    if (selectedCardIds.includes(instanceId)) {
      setSelectedCardIds(selectedCardIds.filter((id) => id !== instanceId));
    } else {
      if (activeChallenge && selectedCardIds.length >= activeChallenge.requiredCardCount) {
        return;
      }
      setSelectedCardIds([...selectedCardIds, instanceId]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="hud-panel rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
              Squad Building Challenges (SBC Hub)
            </h2>
            <p className="text-xs font-mono text-slate-400">
              Exchange unused player cards from your collection to complete tactical requirements and unlock exclusive high-tier packs & rewards!
            </p>
          </div>
        </div>
      </div>

      {sbcMsg && (
        <div className="p-3.5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{sbcMsg}</span>
        </div>
      )}

      {sbcError && (
        <div className="p-3.5 bg-red-950/60 border border-red-800/60 rounded-xl text-red-300 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span>{sbcError}</span>
        </div>
      )}

      {/* Challenges List */}
      {isChallengesLoading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-sm">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
          <span>Loading SBC Challenges...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {challenges.map((challenge: any) => (
            <div
              key={challenge.id}
              className={`hud-panel rounded-3xl p-5 shadow-xl space-y-4 flex flex-col justify-between border transition ${
                challenge.isCompleted
                  ? 'border-emerald-500/40 opacity-60 bg-slate-950'
                  : 'border-slate-800 hover:border-emerald-500/50 bg-slate-950'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-sports font-bold rounded-full uppercase tracking-wider">
                    {challenge.category} Challenge
                  </span>
                  {challenge.isCompleted && (
                    <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      COMPLETED
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-sports font-bold text-slate-100 uppercase tracking-wide">
                    {challenge.title}
                  </h3>
                  <p className="text-xs font-mono text-slate-400 mt-1">{challenge.description}</p>
                </div>

                {/* Requirements Checklist */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[10px] space-y-1 font-mono">
                  <div className="text-slate-500 font-bold text-[9px] uppercase">Submission Criteria</div>
                  <div className="flex justify-between text-slate-300">
                    <span>Required Cards</span>
                    <span className="text-amber-400 font-bold">{challenge.requiredCardCount} Players</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Min Rating OVR</span>
                    <span className="text-emerald-400 font-bold">{challenge.minOvr}+ OVR</span>
                  </div>
                </div>

                {/* Reward Preview */}
                <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-[10px] font-mono flex items-center justify-between text-emerald-300">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Gift className="w-3.5 h-3.5 text-emerald-400" />
                    <span>+{challenge.rewardCoins} Coins • +{challenge.rewardGems} Gems</span>
                  </div>
                  {challenge.rewardPackType && (
                    <span className="text-amber-400 font-bold">{challenge.rewardPackType}</span>
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveChallenge(challenge);
                  setSelectedCardIds([]);
                }}
                disabled={challenge.isCompleted}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{challenge.isCompleted ? 'Challenge Completed' : 'Build & Submit Squad'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* SBC Build Modal */}
      {activeChallenge && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="hud-panel rounded-2xl max-w-xl w-full p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col border border-emerald-500/30">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <h3 className="font-sports font-bold text-slate-100 text-sm uppercase">
                  {activeChallenge.title} ({selectedCardIds.length} / {activeChallenge.requiredCardCount} Cards Selected)
                </h3>
                <p className="text-[11px] font-mono text-slate-400">Select cards from your collection to permanently exchange for rewards</p>
              </div>
              <button onClick={() => setActiveChallenge(null)} className="p-1 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Select Cards Grid */}
            <div className="space-y-2 flex-1 overflow-y-auto pr-1 font-mono text-xs">
              {userCards.map((c: PlayerCardDTO) => {
                const isSelected = selectedCardIds.includes(c.instanceId);
                const isEligible = c.ovr >= activeChallenge.minOvr;

                return (
                  <div
                    key={c.instanceId}
                    onClick={() => isEligible && toggleSelectCard(c.instanceId)}
                    className={`p-2.5 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                        : isEligible
                        ? 'bg-slate-950 border-slate-800 hover:border-emerald-500/50 text-slate-300'
                        : 'bg-slate-950/40 border-slate-800/40 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="font-sports font-bold text-slate-100">{c.name}</div>
                      <div className="text-[10px] text-emerald-400">{c.position} • OVR {c.ovr}</div>
                    </div>
                    {isSelected ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <span className="text-[10px] text-slate-500">Click to Select</span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2">
              <button
                onClick={() => submitMutation.mutate()}
                disabled={submitMutation.isPending || selectedCardIds.length < activeChallenge.requiredCardCount}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition uppercase tracking-wider disabled:opacity-40"
              >
                Submit & Permanently Exchange Cards
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
