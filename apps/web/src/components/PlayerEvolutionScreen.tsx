import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchUserCards, trainPlayerCardApi } from '../api';
import { PlayerCard } from './PlayerCard';
import { PlayerCardDTO } from '@game/shared-types';
import { Zap, Sparkles, Coins, CheckCircle2, AlertCircle, RefreshCw, Flame, ArrowUpRight } from 'lucide-react';

interface PlayerEvolutionScreenProps {
  token: string;
  userWallet: { coins: number; gems: number };
}

export function PlayerEvolutionScreen({ token, userWallet }: PlayerEvolutionScreenProps) {
  const queryClient = useQueryClient();
  const [selectedCard, setSelectedCard] = useState<PlayerCardDTO | null>(null);
  const [trainMsg, setTrainMsg] = useState<string | null>(null);
  const [trainError, setTrainError] = useState<string | null>(null);

  const { data: cardsData, isLoading: isCardsLoading } = useQuery({
    queryKey: ['my-cards', token],
    queryFn: () => fetchUserCards(token),
  });

  const myCards = cardsData?.cards || [];

  const trainMutation = useMutation({
    mutationFn: async (statType: string) => {
      if (!selectedCard) return;
      setTrainError(null);
      setTrainMsg(null);
      return trainPlayerCardApi(token, {
        userCardId: selectedCard.instanceId,
        statBoostType: statType,
      });
    },
    onSuccess: (data) => {
      setTrainMsg(data.message || 'Player stat trained!');
      queryClient.invalidateQueries({ queryKey: ['my-cards'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (err: any) => {
      setTrainError(err.message || 'Failed to train player card');
    },
  });

  const STAT_OPTIONS = [
    { type: 'PACE', label: 'Pace (PAC)', color: 'text-amber-400' },
    { type: 'SHOOTING', label: 'Shooting (SHO)', color: 'text-rose-400' },
    { type: 'PASSING', label: 'Passing (PAS)', color: 'text-emerald-400' },
    { type: 'DRIBBLING', label: 'Dribbling (DRI)', color: 'text-purple-400' },
    { type: 'DEFENSE', label: 'Defending (DEF)', color: 'text-blue-400' },
    { type: 'PHYSICAL', label: 'Physical (PHY)', color: 'text-cyan-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="hud-panel rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
              Player Training & Evolutions Hub
            </h2>
            <p className="text-xs font-mono text-slate-400">
              Train your squad players by spending Coins to boost individual stats (+1 PAC, SHO, PAS, DRI, DEF, PHY) and upgrade OVR rating!
            </p>
          </div>
        </div>
      </div>

      {trainMsg && (
        <div className="p-3.5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{trainMsg}</span>
        </div>
      )}

      {trainError && (
        <div className="p-3.5 bg-red-950/60 border border-red-800/60 rounded-xl text-red-300 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span>{trainError}</span>
        </div>
      )}

      {/* Main Layout: Left Card List, Right Training Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card Selector List */}
        <div className="hud-panel rounded-3xl p-4 shadow-xl space-y-3 md:col-span-1">
          <span className="font-sports font-bold text-slate-200 text-xs uppercase flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Select Player to Train</span>
          </span>

          {isCardsLoading ? (
            <div className="p-6 text-center text-slate-400 font-mono text-xs">Loading collection...</div>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {myCards.map((card: PlayerCardDTO) => {
                const isSelected = selectedCard?.instanceId === card.instanceId;

                return (
                  <div
                    key={card.instanceId}
                    onClick={() => setSelectedCard(card)}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500 text-amber-200 shadow'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-sports font-bold text-xs text-slate-100">{card.name}</div>
                      <div className="text-[10px] font-mono text-emerald-400">{card.position} • OVR {card.ovr}</div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-500" />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Training Action Console */}
        <div className="hud-panel rounded-3xl p-6 shadow-xl space-y-6 md:col-span-2 border border-amber-500/30 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
          {!selectedCard ? (
            <div className="p-12 text-center text-slate-400 font-mono text-xs space-y-2">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto opacity-50" />
              <p>Select a player card from the list on the left to start training stats.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Selected Card Header */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-4">
                  <div className="scale-75 origin-left">
                    <PlayerCard card={selectedCard} />
                  </div>
                  <div>
                    <h3 className="text-xl font-sports font-bold text-slate-100 uppercase">{selectedCard.name}</h3>
                    <p className="text-xs font-mono text-emerald-400">{selectedCard.club} • {selectedCard.position} • OVR {selectedCard.ovr}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-1">Level {selectedCard.level} • Training XP {selectedCard.xp}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs font-mono text-right">
                  <div className="text-slate-500 text-[10px]">Training Cost</div>
                  <div className="font-bold text-amber-400 flex items-center justify-end gap-1">
                    <Coins className="w-3.5 h-3.5" />
                    500 Coins / Stat Boost
                  </div>
                </div>
              </div>

              {/* Stat Upgrade Options Grid */}
              <div className="space-y-3">
                <span className="font-sports font-bold text-slate-200 text-xs uppercase block">Select Attribute to Train (+1 Stat)</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {STAT_OPTIONS.map((opt) => (
                    <button
                      key={opt.type}
                      onClick={() => trainMutation.mutate(opt.type)}
                      disabled={trainMutation.isPending || (userWallet?.coins || 0) < 500}
                      className="p-3 bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-xl transition flex flex-col items-center justify-center space-y-1 group disabled:opacity-40"
                    >
                      <span className={`font-sports font-bold text-xs uppercase ${opt.color}`}>{opt.label}</span>
                      <span className="text-[10px] font-mono text-slate-400 group-hover:text-amber-300">Train (+1 Stat)</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
