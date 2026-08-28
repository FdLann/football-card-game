import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pullGachaApi } from '../api';
import { PackType, GachaPullResponse } from '@game/shared-types';
import { PACK_DEFINITIONS } from '@game/game-config';
import { GachaRevealModal } from './GachaRevealModal';
import { Sparkles, Coins, Gem, Loader2, AlertCircle, ShoppingBag, ShieldAlert, Zap, Layers, Trophy } from 'lucide-react';

interface GachaStoreProps {
  token: string;
  userWallet: { coins: number; gems: number };
}

export function GachaStore({ token, userWallet }: GachaStoreProps) {
  const [activeResult, setActiveResult] = useState<GachaPullResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const pullMutation = useMutation({
    mutationFn: async (packType: PackType) => {
      setErrorMessage(null);
      const idempotencyKey = `gacha_req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      return pullGachaApi(token, packType, idempotencyKey);
    },
    onSuccess: (data) => {
      setActiveResult(data);
      queryClient.invalidateQueries({ queryKey: ['my-cards'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Gacha pack opening failed');
    },
  });

  const handlePull = (packType: PackType) => {
    const pack = PACK_DEFINITIONS[packType];
    if (!pack) return;

    if (pack.currencyType === 'COIN' && userWallet.coins < pack.cost) {
      setErrorMessage(`Insufficient Coins! You need ${pack.cost.toLocaleString()} Coins to open ${pack.name}.`);
      return;
    }
    if (pack.currencyType === 'GEM' && userWallet.gems < pack.cost) {
      setErrorMessage(`Insufficient Gems! You need ${pack.cost.toLocaleString()} Gems to open ${pack.name}.`);
      return;
    }
    pullMutation.mutate(packType);
  };

  const packList = Object.values(PACK_DEFINITIONS);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="hud-panel rounded-2xl p-5 shadow-xl space-y-2 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
                EA FC Ultimate Team Pack Store
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Open multi-player packs containing 5 to 10 players per pack. Store items in your Club or Quick Sell for Coins instantly!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 bg-red-950/60 border border-red-800/60 rounded-2xl text-red-300 text-xs font-mono flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-red-400 font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Development Rate Note */}
      <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-400 flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          <strong>EA FC Multi-Item Pack Engine:</strong> Each pack contains guaranteed 5 to 10 player cards with multi-card Quick Sell & duplicate shard conversion.
        </span>
      </div>

      {/* Packs Grid (EA FC Pack Store Catalog) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packList.map((pack) => {
          const isCoin = pack.currencyType === 'COIN';
          const canAfford = isCoin ? userWallet.coins >= pack.cost : userWallet.gems >= pack.cost;

          return (
            <div
              key={pack.type}
              className={`hud-panel rounded-3xl p-5 shadow-xl space-y-4 flex flex-col justify-between relative overflow-hidden group border transition ${
                pack.type === 'PROMO_TOTS_PACK'
                  ? 'border-cyan-400 shadow-cyan-950/50 hover:border-cyan-300 bg-gradient-to-b from-cyan-950/60 via-blue-950/40 to-slate-950'
                  : pack.type === 'PROMO_TOTW_PACK'
                  ? 'border-amber-400 shadow-amber-950/50 hover:border-amber-300 bg-gradient-to-b from-amber-950/60 via-yellow-950/30 to-slate-950'
                  : pack.type === 'ULTIMATE_PACK'
                  ? 'border-purple-500/50 hover:border-purple-400 bg-gradient-to-b from-purple-950/40 via-slate-900 to-slate-950'
                  : pack.type === 'JUMBO_GOLD_PACK'
                  ? 'border-amber-500/40 hover:border-amber-400 bg-gradient-to-b from-amber-950/30 via-slate-900 to-slate-950'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-950'
              }`}
            >
              <div className="space-y-3 z-10">
                {/* Pack Header & Badge */}
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-sports font-bold rounded-full uppercase tracking-wider border ${
                      pack.type === 'PROMO_TOTS_PACK'
                        ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-slate-950 font-black border-cyan-400'
                        : pack.type === 'PROMO_TOTW_PACK'
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black border-amber-400'
                        : pack.type === 'ULTIMATE_PACK'
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                        : pack.type === 'JUMBO_GOLD_PACK'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : isCoin
                        ? 'bg-slate-900 text-slate-300 border-slate-800'
                        : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    }`}
                  >
                    {pack.cardsPerPack} Players Pack
                  </span>

                  <div className="flex items-center gap-1 font-mono-num font-bold text-sm">
                    {isCoin ? (
                      <span className="text-amber-400 flex items-center gap-1">
                        <Coins className="w-4 h-4" />
                        {pack.cost.toLocaleString()} Coins
                      </span>
                    ) : (
                      <span className="text-cyan-400 flex items-center gap-1">
                        <Gem className="w-4 h-4" />
                        {pack.cost.toLocaleString()} Gems
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-sports font-bold text-slate-100 uppercase tracking-wide">
                    {pack.name}
                  </h3>
                  <p className="text-xs font-mono text-slate-400 mt-1">{pack.description}</p>
                </div>

                {/* Drop Rates Breakdown Box */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[10px] space-y-1 font-mono">
                  <div className="text-slate-500 text-[9px] uppercase font-bold mb-1">
                    Pack Items & Odds Breakdown
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Guaranteed Items</span>
                    <span className="text-emerald-400 font-bold">{pack.cardsPerPack} Players</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Rare / Epic Rate</span>
                    <span className="text-purple-400">
                      {Math.round(((pack.dropRates.RARE || 0) + (pack.dropRates.EPIC || 0)) * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-amber-400 font-bold">
                    <span>Legendary Rate</span>
                    <span>{((pack.dropRates.LEGENDARY || 0) * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* Action Open Button */}
              <button
                onClick={() => handlePull(pack.type)}
                disabled={pullMutation.isPending || !canAfford}
                className={`w-full py-3 font-sports font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-2 uppercase tracking-wider disabled:opacity-40 z-10 ${
                  pack.type === 'ULTIMATE_PACK'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white'
                    : isCoin
                    ? 'bg-amber-600 hover:bg-amber-500 text-slate-950'
                    : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950'
                }`}
              >
                {pullMutation.isPending && pullMutation.variables === pack.type ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Open Pack ({pack.cost.toLocaleString()} {isCoin ? 'Coins' : 'Gems'})</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Multi-Item EA FC Reveal Modal */}
      <GachaRevealModal token={token} result={activeResult} onClose={() => setActiveResult(null)} />
    </div>
  );
}
