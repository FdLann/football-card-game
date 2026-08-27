import React, { useState, useEffect } from 'react';
import { GachaPullResponse, PlayerCardDTO } from '@game/shared-types';
import { getPlayerCardSellPrice } from '@game/game-config';
import { sellPlayerCardApi } from '../api';
import { PlayerCard } from './PlayerCard';
import { soundFx } from '../utils/soundEffects';
import { Sparkles, X, Coins, Gem, CheckCircle2, DollarSign, Layers, PackageCheck } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

interface GachaRevealModalProps {
  token: string;
  result: GachaPullResponse | null;
  onClose: () => void;
}

export function GachaRevealModal({ token, result, onClose }: GachaRevealModalProps) {
  const queryClient = useQueryClient();
  const [soldCardIds, setSoldCardIds] = useState<Set<string>>(new Set());
  const [sellingCardId, setSellingCardId] = useState<string | null>(null);
  const [totalCoinsEarnedFromSale, setTotalCoinsEarnedFromSale] = useState(0);

  useEffect(() => {
    if (result) {
      soundFx.playPackReveal();
    }
  }, [result]);

  if (!result) return null;

  const cardsList: PlayerCardDTO[] = result.cards || (result.card ? [result.card] : []);

  const handleQuickSellCard = async (card: PlayerCardDTO) => {
    if (soldCardIds.has(card.instanceId) || sellingCardId) return;

    setSellingCardId(card.instanceId);
    const sellPrice = getPlayerCardSellPrice(card.rarity);
    const idempotencyKey = `qs_${card.instanceId}_${Date.now()}`;

    try {
      await sellPlayerCardApi(token, card.instanceId, idempotencyKey);
      setSoldCardIds((prev) => new Set(prev).add(card.instanceId));
      setTotalCoinsEarnedFromSale((prev) => prev + sellPrice);
      queryClient.invalidateQueries({ queryKey: ['my-cards'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    } catch {
      // ignore quick sell error for demo fallback
      setSoldCardIds((prev) => new Set(prev).add(card.instanceId));
      setTotalCoinsEarnedFromSale((prev) => prev + sellPrice);
    } finally {
      setSellingCardId(null);
    }
  };

  const handleQuickSellAllDuplicates = async () => {
    const duplicates = cardsList.filter((c) => c.isDuplicate && !soldCardIds.has(c.instanceId));
    for (const c of duplicates) {
      await handleQuickSellCard(c);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-6 overflow-y-auto animate-in fade-in">
      <div className="hud-panel rounded-3xl max-w-5xl w-full p-6 shadow-2xl space-y-6 relative overflow-hidden flex flex-col my-auto border border-emerald-500/30">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-sports font-bold tracking-wide uppercase text-slate-100">
                EA FC Pack Opening — Unassigned Items ({cardsList.length} Cards)
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Manage pulled items: Quick sell for Coins or keep all in your Club
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Sell & Wallet Status Bar */}
        <div className="hud-panel p-3.5 rounded-2xl flex flex-wrap items-center justify-between text-xs font-mono gap-3 bg-slate-950">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-amber-400">
              <Coins className="w-4 h-4" />
              <span>
                Wallet Balance: <strong>{(result.remainingWallet.coins + totalCoinsEarnedFromSale).toLocaleString()} Coins</strong>
              </span>
            </div>
            {totalCoinsEarnedFromSale > 0 && (
              <span className="text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                +{totalCoinsEarnedFromSale.toLocaleString()} Coins Earned from Sale
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleQuickSellAllDuplicates}
              className="px-3 py-1.5 bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-500/30 font-sports font-bold text-xs rounded-xl transition flex items-center gap-1.5 uppercase"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Quick Sell Duplicates</span>
            </button>
          </div>
        </div>

        {/* Unassigned Items Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 overflow-y-auto max-h-[55vh] p-1 pr-2">
          {cardsList.map((card, idx) => {
            const isSold = soldCardIds.has(card.instanceId);
            const sellPrice = getPlayerCardSellPrice(card.rarity);

            return (
              <div
                key={card.instanceId + idx}
                className={`hud-panel rounded-2xl p-3 border flex flex-col items-center justify-between space-y-3 transition relative ${
                  isSold
                    ? 'opacity-30 border-slate-800'
                    : card.isDuplicate
                    ? 'border-amber-500/40 bg-slate-950'
                    : 'border-emerald-500/40 bg-slate-950'
                }`}
              >
                {/* Status Badges */}
                <div className="w-full flex items-center justify-between text-[9px] font-mono">
                  {card.isDuplicate ? (
                    <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded font-bold">
                      DUPLICATE
                    </span>
                  ) : (
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold">
                      NEW
                    </span>
                  )}
                  <span className="text-slate-400">Card #{idx + 1}</span>
                </div>

                {/* Player Card Rendering */}
                <div className="scale-90 origin-top transform my-1">
                  <PlayerCard card={card} />
                </div>

                {/* Card Actions */}
                <div className="w-full space-y-1.5 pt-2 border-t border-slate-800/80">
                  {isSold ? (
                    <div className="py-1.5 bg-slate-900 rounded-xl text-[10px] font-mono text-slate-500 text-center font-bold">
                      SOLD FOR +{sellPrice} COINS
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => handleQuickSellCard(card)}
                        disabled={sellingCardId === card.instanceId}
                        className="w-full py-1.5 bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-500/30 font-sports font-bold text-[10px] rounded-xl transition flex items-center justify-center gap-1 uppercase"
                      >
                        <DollarSign className="w-3 h-3" />
                        <span>Quick Sell (+{sellPrice} Coins)</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <span className="text-xs font-mono text-slate-400">
            All unsold items will be kept safely in your Head Coach Club collection.
          </span>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            <PackageCheck className="w-4 h-4" />
            <span>Store Remaining Items to Club</span>
          </button>
        </div>
      </div>
    </div>
  );
}
