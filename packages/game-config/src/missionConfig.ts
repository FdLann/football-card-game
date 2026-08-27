export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  category: 'DAILY' | 'WEEKLY' | 'ACHIEVEMENT';
  eventType: 'MATCH_PLAYED' | 'MATCH_WON' | 'GOALS_SCORED' | 'GACHA_PULLED' | 'SQUAD_SAVED' | 'CARDS_COLLECTED';
  targetCount: number;
  rewardCoins: number;
  rewardGems: number;
}

export const DATA_DRIVEN_MISSIONS: MissionDefinition[] = [
  // Daily Missions
  {
    id: 'dm_play_match',
    title: 'Play 1 Match',
    description: 'Complete 1 full match against any team.',
    category: 'DAILY',
    eventType: 'MATCH_PLAYED',
    targetCount: 1,
    rewardCoins: 300,
    rewardGems: 10,
  },
  {
    id: 'dm_score_goals',
    title: 'Goal Scorer',
    description: 'Score 2 goals in match simulations.',
    category: 'DAILY',
    eventType: 'GOALS_SCORED',
    targetCount: 2,
    rewardCoins: 400,
    rewardGems: 15,
  },
  {
    id: 'dm_gacha_pull',
    title: 'Pack Collector',
    description: 'Open 1 Gacha Pack from the store.',
    category: 'DAILY',
    eventType: 'GACHA_PULLED',
    targetCount: 1,
    rewardCoins: 200,
    rewardGems: 5,
  },

  // Weekly Missions
  {
    id: 'wm_win_3_matches',
    title: 'Victorious Streak',
    description: 'Win 3 matches in match simulations.',
    category: 'WEEKLY',
    eventType: 'MATCH_WON',
    targetCount: 3,
    rewardCoins: 1200,
    rewardGems: 40,
  },
  {
    id: 'wm_save_squad',
    title: 'Master Tactician',
    description: 'Save and validate your active squad lineup.',
    category: 'WEEKLY',
    eventType: 'SQUAD_SAVED',
    targetCount: 1,
    rewardCoins: 800,
    rewardGems: 25,
  },

  // Achievements
  {
    id: 'ach_first_win',
    title: 'First Victory',
    description: 'Win your very first simulated football match.',
    category: 'ACHIEVEMENT',
    eventType: 'MATCH_WON',
    targetCount: 1,
    rewardCoins: 1000,
    rewardGems: 50,
  },
  {
    id: 'ach_collect_5_cards',
    title: 'Squad Expansion',
    description: 'Own at least 5 player cards in your collection.',
    category: 'ACHIEVEMENT',
    eventType: 'CARDS_COLLECTED',
    targetCount: 5,
    rewardCoins: 1500,
    rewardGems: 75,
  },
];
