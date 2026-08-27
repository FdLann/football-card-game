import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchUserCards } from '../api';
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

const POSITIONS = ['ALL', 'ST', 'CF', 'LW', 'RW', 'CAM', 'CM', 'CDM', 'LM', 'RM', 'CB', 'LB', 'RB', 'GK'];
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
    queryFn: () => fetchUserCards(token),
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
    return Math.max(...rawCards.map((c) => c.ovr));
  }, [rawCards]);

  return (
    <div className="space-y-6">
      {/* Collection Stats Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Total Cards</div>
            <div className="text-xl font-extrabold text-slate-100">{data?.totalCards ?? 0}</div>
          </div>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Unique Players</div>
            <div className="text-xl font-extrabold text-slate-100">{data?.uniqueCards ?? 0}</div>
          </div>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Duplicates</div>
            <div className="text-xl font-extrabold text-amber-300">{data?.duplicateCount ?? 0}</div>
          </div>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Highest OVR</div>
            <div className="text-xl font-extrabold text-purple-300">{maxOvrCard > 0 ? maxOvrCard : '-'}</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by player name, club, or nation..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/60 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Position Filter */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none text-xs"
              >
                {POSITIONS.map((p) => (
                  <option key={p} value={p} className="bg-slate-900 text-slate-200">
                    Pos: {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Rarity Filter */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
              <select
                value={selectedRarity}
                onChange={(e) => setSelectedRarity(e.target.value as any)}
                className="bg-transparent text-slate-200 focus:outline-none text-xs uppercase"
              >
                {RARITIES.map((r) => (
                  <option key={r} value={r} className="bg-slate-900 text-slate-200">
                    Rarity: {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-slate-200 focus:outline-none text-xs"
              >
                <option value="ovr" className="bg-slate-900">Sort by OVR</option>
                <option value="level" className="bg-slate-900">Sort by Level</option>
                <option value="name" className="bg-slate-900">Sort by Name</option>
                <option value="rarity" className="bg-slate-900">Sort by Rarity</option>
              </select>
              <button
                type="button"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="font-bold text-emerald-400 px-1 hover:text-emerald-300"
                title="Toggle Sort Order"
              >
                {sortOrder.toUpperCase()}
              </button>
            </div>
          </div>
        </div>

        {/* Duplicates Filter Toggle & Refresh */}
        <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-300">
            <input
              type="checkbox"
              checked={duplicatesOnly}
              onChange={(e) => setDuplicatesOnly(e.target.checked)}
              className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-emerald-500"
            />
            <span>Show Duplicates Only</span>
          </label>

          <div className="flex items-center gap-3">
            <span className="text-slate-500 font-mono text-[11px]">
              Showing {processedCards.length} of {rawCards.length} cards
            </span>
            <button
              onClick={() => refetch()}
              disabled={isLoading || isRefetching}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition"
              title="Refresh Collection"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid Display Area */}
      {isLoading ? (
        <div className="flex items-center justify-center p-16 text-slate-400 gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
          <span>Fetching Player Cards Collection...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-red-950/40 border border-red-800/40 rounded-2xl text-red-300 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-sm">Failed to Load Collection</h3>
            <p className="text-xs text-red-400/90 mt-1">{(error as Error).message}</p>
          </div>
        </div>
      ) : processedCards.length === 0 ? (
        <div className="p-16 text-center bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-500 space-y-2">
          <Layers className="w-10 h-10 mx-auto text-slate-600 mb-2" />
          <h3 className="font-bold text-slate-300">No Player Cards Found</h3>
          <p className="text-xs max-w-sm mx-auto">
            Try adjusting your search query, position, or rarity filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {processedCards.map((card) => (
            <PlayerCard key={card.instanceId} card={card} onClick={setSelectedCard} />
          ))}
        </div>
      )}

      {/* Player Detail Modal */}
      <PlayerDetailModal card={selectedCard} onClose={() => setSelectedCard(null)} />
    </div>
  );
}
