import { PlayerCardDTO, PlayerRarity } from './entities.js';

export interface CardFilterOptions {
  position?: string; // 'ALL' or specific position e.g. 'ST', 'CM', 'CB'
  rarity?: PlayerRarity | 'ALL';
  searchQuery?: string;
  duplicatesOnly?: boolean;
}

export type CardSortBy = 'ovr' | 'level' | 'name' | 'rarity';
export type SortOrder = 'asc' | 'desc';

const RARITY_WEIGHTS: Record<PlayerRarity, number> = {
  COMMON: 1,
  UNCOMMON: 2,
  RARE: 3,
  EPIC: 4,
  LEGENDARY: 5,
  MYTHIC: 6,
  TOTW: 7,
  TOTS: 8,
  FUTTIES: 10,
  ICON_HERO: 9,
};

export function filterPlayerCards(
  cards: PlayerCardDTO[],
  options: CardFilterOptions
): PlayerCardDTO[] {
  return cards.filter((card) => {
    // 1. Position Filter
    if (options.position && options.position !== 'ALL') {
      if (card.position.toUpperCase() !== options.position.toUpperCase()) {
        return false;
      }
    }

    // 2. Rarity Filter
    if (options.rarity && options.rarity !== 'ALL') {
      if (card.rarity !== options.rarity) {
        return false;
      }
    }

    // 3. Search Query Filter (name, club, league, nation)
    if (options.searchQuery && options.searchQuery.trim() !== '') {
      const q = options.searchQuery.trim().toLowerCase();
      const matchName = card.name.toLowerCase().includes(q);
      const matchClub = card.club.toLowerCase().includes(q);
      const matchNation = card.nation.toLowerCase().includes(q);
      const matchLeague = card.league.toLowerCase().includes(q);
      if (!matchName && !matchClub && !matchNation && !matchLeague) {
        return false;
      }
    }

    // 4. Duplicates Only Filter
    if (options.duplicatesOnly) {
      if (!card.isDuplicate) {
        return false;
      }
    }

    return true;
  });
}

export function sortPlayerCards(
  cards: PlayerCardDTO[],
  sortBy: CardSortBy = 'ovr',
  order: SortOrder = 'desc'
): PlayerCardDTO[] {
  const sorted = [...cards];
  const factor = order === 'desc' ? -1 : 1;

  return sorted.sort((a, b) => {
    if (sortBy === 'ovr') {
      if (a.ovr !== b.ovr) return (a.ovr - b.ovr) * factor;
      return a.name.localeCompare(b.name);
    }

    if (sortBy === 'level') {
      if (a.level !== b.level) return (a.level - b.level) * factor;
      return (a.ovr - b.ovr) * factor;
    }

    if (sortBy === 'rarity') {
      const wA = RARITY_WEIGHTS[a.rarity] || 1;
      const wB = RARITY_WEIGHTS[b.rarity] || 1;
      if (wA !== wB) return (wA - wB) * factor;
      return (a.ovr - b.ovr) * factor;
    }

    if (sortBy === 'name') {
      return a.name.localeCompare(b.name) * factor;
    }

    return 0;
  });
}
