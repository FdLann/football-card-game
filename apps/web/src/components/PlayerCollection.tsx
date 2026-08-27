import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchUserCollection } from '../api';
import { PlayerCard } from './PlayerCard';
import { PlayerDetailModal } from './PlayerDetailModal';
import {
  filterPlayerCards,
  sortPlayerCards,
  PlayerCardDTO,
  PlayerRarity,
  CardSortBy,
  SortOrder,
} from '@game/shared-types';
import {
  Search,
  Filter,
  ArrowUpDown,
  Layers,
  Award,
  Users,
  Sparkles,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

interface PlayerCollectionProps {
  token: string;
}

const RARITIES: (PlayerRarity | 'ALL')[] = ['ALL', 'COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];

export function PlayerCollection({ token }: PlayerCollectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('ALL');
  const [selectedRarity, setSelectedRarity] = useState<PlayerRarity | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<CardSortBy>('ovr');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [duplicatesOnly, setDuplicatesOnly] = useState(false);
  const [selectedCard, setSelectedCard] = useState<PlayerCardDTO | null>(null);

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['my-cards', token],
    queryFn: () => fetchUserCollection(token),
  });

  const rawCards = data?.cards || [];

  // Filter & Sort computation
  const processedCards = useMemo(() => {
    const filtered = filterPlayerCards(rawCards, {
      position: selectedPosition,
      rarity: selectedRarity,
      searchQuery,
      duplicatesOnly,
    });
    return sortPlayerCards(filtered, sortBy, sortOrder);
  }, [rawCards, selectedPosition, selectedRarity, searchQuery, duplicatesOnly, sortBy, sortOrder]);

  const maxOvrCard = useMemo(() => {
    if (rawCards.length === 0) return 0;
    return Math.max(...rawCards.map((c: PlayerCardDTO) => c.ovr));
  }, [rawCards]);

  return (
    <div className="space-y-6">
      {/* Collection Stats Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-semibold uppercase block">Total Unique</span>
            <span className="text-lg font-black text-slate-100">{rawCards.length} Cards</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-semibold uppercase block">Top Rating</span>
            <span className="text-lg font-black text-amber-400">{maxOvrCard > 0 ? `${maxOvrCard} OVR` : 'N/A'}</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-semibold uppercase block">Showing</span>
            <span className="text-lg font-black text-slate-100">{processedCards.length} Cards</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-semibold uppercase block">Filter Mode</span>
            <span className="text-xs font-bold text-slate-300 truncate block">
              {duplicatesOnly ? 'Duplicates Only' : 'All Collection'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Filter Toolbar */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search player by name, club, or nation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-emerald-500/50 transition"
            />
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDuplicatesOnly(!duplicatesOnly)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold transition flex items-center gap-2 ${
                duplicatesOnly
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Duplicates</span>
            </button>

            <button
              onClick={() => refetch()}
              disabled={isRefetching}
              className="p-2 bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition disabled:opacity-50"
              title="Refresh Collection"
            >
              <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
          <span className="text-xs text-slate-400 font-medium">Loading Player Collection...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-red-950/40 border border-red-800/40 rounded-2xl text-center space-y-2">
          <AlertCircle className="w-6 h-6 text-red-400 mx-auto" />
          <p className="text-xs text-red-300 font-bold">Failed to load collection</p>
          <p className="text-[11px] text-red-400/80">{(error as any)?.message}</p>
        </div>
      ) : processedCards.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-2xl space-y-2">
          <p className="text-xs text-slate-400 font-medium">No player cards match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {processedCards.map((card: PlayerCardDTO) => (
            <div
              key={card.instanceId}
              onClick={() => setSelectedCard(card)}
              className="cursor-pointer transition transform hover:-translate-y-1"
            >
              <PlayerCard card={card} />
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail View */}
      {selectedCard && (
        <PlayerDetailModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
        />
      )}
    </div>
  );
}
