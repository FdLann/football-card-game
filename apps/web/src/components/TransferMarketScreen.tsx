import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchMarketListingsApi, createMarketListingApi, buyNowMarketListingApi, fetchUserCards } from '../api';
import { PlayerCard } from './PlayerCard';
import { PlayerCardDTO } from '@game/shared-types';
import { MARKET_CONFIG, calculateNetProceeds } from '@game/game-config';
import { ShoppingCart, Tag, Coins, Search, Plus, AlertCircle, CheckCircle2, RefreshCw, X, ShieldAlert } from 'lucide-react';

interface TransferMarketScreenProps {
  token: string;
  userWallet: { coins: number; gems: number };
}

export function TransferMarketScreen({ token, userWallet }: TransferMarketScreenProps) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPos, setSelectedPos] = useState<string>('ALL');
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [selectedCardToList, setSelectedCardToList] = useState<PlayerCardDTO | null>(null);
  const [buyNowPriceInput, setBuyNowPriceInput] = useState<number>(2500);
  const [marketMsg, setMarketMsg] = useState<string | null>(null);
  const [marketError, setMarketError] = useState<string | null>(null);

  const { data: marketData, isLoading: isMarketLoading } = useQuery({
    queryKey: ['market-listings'],
    queryFn: () => fetchMarketListingsApi(),
  });

  const { data: collectionData } = useQuery({
    queryKey: ['my-cards', token],
    queryFn: () => fetchUserCards(token),
  });

  const listings = marketData?.listings || [];
  const myCards = collectionData?.cards || [];

  const listMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCardToList) return;
      setMarketError(null);
      setMarketMsg(null);
      return createMarketListingApi(token, {
        userCardId: selectedCardToList.instanceId,
        startPrice: Math.floor(buyNowPriceInput * 0.7),
        buyNowPrice: buyNowPriceInput,
      });
    },
    onSuccess: (data) => {
      setMarketMsg(data.message || 'Card listed on Transfer Market!');
      setIsListModalOpen(false);
      setSelectedCardToList(null);
      queryClient.invalidateQueries({ queryKey: ['market-listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-cards'] });
    },
    onError: (err: any) => {
      setMarketError(err.message || 'Failed to list card');
    },
  });

  const buyNowMutation = useMutation({
    mutationFn: async (listingId: string) => {
      setMarketError(null);
      setMarketMsg(null);
      return buyNowMarketListingApi(token, listingId);
    },
    onSuccess: (data) => {
      setMarketMsg(data.message || 'Purchased card!');
      queryClient.invalidateQueries({ queryKey: ['market-listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-cards'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (err: any) => {
      setMarketError(err.message || 'Failed to buy card');
    },
  });

  const filteredListings = useMemo(() => {
    return listings.filter((item: any) => {
      const cName = item.card?.name || '';
      const cClub = item.card?.club || '';
      const matchSearch =
        !searchTerm ||
        cName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cClub.toLowerCase().includes(searchTerm.toLowerCase());
      const matchPos = selectedPos === 'ALL' || item.card?.position === selectedPos;
      return matchSearch && matchPos;
    });
  }, [listings, searchTerm, selectedPos]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="hud-panel rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
                P2P Transfer Market & Auction House
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Buy and sell player cards directly with other Head Coaches worldwide. (5% Market Tax applied to seller).
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsListModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition shadow flex items-center gap-2 uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>List Card for Sale</span>
          </button>
        </div>
      </div>

      {/* Market Note */}
      <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-400 flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          <strong>Live Market Economy:</strong> Purchases deduct Coins atomically and transfer card ownership to your Head Coach Club.
        </span>
      </div>

      {marketMsg && (
        <div className="p-3.5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{marketMsg}</span>
        </div>
      )}

      {marketError && (
        <div className="p-3.5 bg-red-950/60 border border-red-800/60 rounded-xl text-red-300 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span>{marketError}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="hud-panel p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search player name or club..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          {/* Position Selector */}
          <select
            value={selectedPos}
            onChange={(e) => setSelectedPos(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-300 font-bold focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Positions</option>
            <option value="ST">ST (Striker)</option>
            <option value="CAM">CAM (Attacking Mid)</option>
            <option value="CM">CM (Central Mid)</option>
            <option value="CB">CB (Center Back)</option>
            <option value="GK">GK (Goalkeeper)</option>
          </select>
        </div>
      </div>

      {/* Active Market Listings Grid */}
      {isMarketLoading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-sm">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
          <span>Fetching Live Market Auctions...</span>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="hud-panel rounded-2xl p-12 text-center space-y-2">
          <Tag className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="font-mono text-xs text-slate-400">No active card listings match your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredListings.map((item: any) => (
            <div key={item.id} className="hud-panel rounded-2xl p-4 space-y-3 border border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[10px] font-mono border-b border-slate-800 pb-2">
                <span className="text-slate-400">Seller: <strong className="text-slate-200">{item.sellerUsername}</strong></span>
                <span className="text-emerald-400 font-bold uppercase">{item.status}</span>
              </div>

              <div className="scale-90 origin-top transform my-1 flex justify-center">
                <PlayerCard card={item.card} />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">Buy Now Price:</span>
                  <span className="text-amber-400 font-mono-num font-bold flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" />
                    {item.buyNowPrice.toLocaleString()} Coins
                  </span>
                </div>

                <button
                  onClick={() => buyNowMutation.mutate(item.id)}
                  disabled={buyNowMutation.isPending || userWallet.coins < item.buyNowPrice}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Buy Now ({item.buyNowPrice.toLocaleString()} Coins)</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List Card for Sale Modal */}
      {isListModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="hud-panel rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-sports font-bold text-slate-100 text-sm uppercase">List Card for Sale on Market</h3>
              <button onClick={() => setIsListModalOpen(false)} className="p-1 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Select Card Step */}
            {!selectedCardToList ? (
              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                <p className="text-xs font-mono text-slate-400">Select an owned player card to put on sale:</p>
                <div className="grid grid-cols-2 gap-3">
                  {myCards.map((c: PlayerCardDTO) => (
                    <div
                      key={c.instanceId}
                      onClick={() => setSelectedCardToList(c)}
                      className="p-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-xl cursor-pointer transition flex items-center justify-between"
                    >
                      <div>
                        <div className="font-sports font-bold text-xs text-slate-100">{c.name}</div>
                        <div className="text-[10px] font-mono text-emerald-400">{c.position} • OVR {c.ovr}</div>
                      </div>
                      <Tag className="w-4 h-4 text-slate-500" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Set Price Step */
              <div className="space-y-4">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs font-mono">
                  <div>
                    <div className="font-sports font-bold text-slate-100">{selectedCardToList.name}</div>
                    <div className="text-emerald-400">{selectedCardToList.position} • OVR {selectedCardToList.ovr}</div>
                  </div>
                  <button onClick={() => setSelectedCardToList(null)} className="text-xs text-slate-400 underline hover:text-white">
                    Change Card
                  </button>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <label className="text-slate-300 font-bold block">Buy Now Price (Coins):</label>
                  <input
                    type="number"
                    value={buyNowPriceInput}
                    onChange={(e) => setBuyNowPriceInput(Math.max(100, parseInt(e.target.value, 10) || 100))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-amber-400 font-bold focus:outline-none focus:border-emerald-500/60"
                  />
                  <p className="text-[10px] text-slate-500">
                    Net Proceeds after 5% Market Tax: <strong className="text-emerald-400">+{calculateNetProceeds(buyNowPriceInput).netProceeds.toLocaleString()} Coins</strong>
                  </p>
                </div>

                <button
                  onClick={() => listMutation.mutate()}
                  disabled={listMutation.isPending}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition uppercase tracking-wider"
                >
                  Publish Listing to Market
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
