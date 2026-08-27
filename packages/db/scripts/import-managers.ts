import fs from 'fs';
import path from 'path';

// Path to dataset managers.json
const datasetPath = path.resolve('infra/dataset/manager/managers.json');
const rawData = fs.readFileSync(datasetPath, 'utf-8');
const rawList = JSON.parse(rawData);

// Additional managers requested by user
const additionalManagers = [
  {
    id: 'sferguson',
    name: 'Sir Alex Ferguson',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Sir_Alex_Ferguson_2012.jpg/400px-Sir_Alex_Ferguson_2012.jpg',
    nation: 'Scotland',
    league: 'Icon Legends',
    tacticalStyle: 'COUNTER_ATTACK',
  },
  {
    id: 'cancelotti',
    name: 'Carlo Ancelotti',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Carlo_Ancelotti_2016.jpg/400px-Carlo_Ancelotti_2016.jpg',
    nation: 'Italy',
    league: 'La Liga',
    tacticalStyle: 'BALANCED',
  },
  {
    id: 'sty',
    name: 'Shin Tae-yong',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Shin_Tae-yong.jpg/400px-Shin_Tae-yong.jpg',
    nation: 'South Korea',
    league: 'International',
    tacticalStyle: 'COUNTER_ATTACK',
  },
  {
    id: 'awenger',
    name: 'Arsène Wenger',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Arsene_Wenger_2015.jpg/400px-Arsene_Wenger_2015.jpg',
    nation: 'France',
    league: 'Icon Legends',
    tacticalStyle: 'POSSESSION',
  },
  {
    id: 'lscaloni',
    name: 'Lionel Scaloni',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Lionel_Scaloni_2022.jpg/400px-Lionel_Scaloni_2022.jpg',
    nation: 'Argentina',
    league: 'International',
    tacticalStyle: 'BALANCED',
  },
];

function getTacticalStyle(prof: any, forced?: string) {
  if (forced) return forced;
  if (!prof) return 'BALANCED';
  const pos = prof.possessionGame || 0;
  const qc = prof.quickCounter || 0;
  const lbc = prof.longBallCounter || prof.longBall || 0;

  if (pos >= qc && pos >= lbc) return 'POSSESSION';
  if (qc >= pos && qc >= lbc) return 'COUNTER_ATTACK';
  if (lbc >= pos && lbc >= qc) return 'DEFENSIVE';
  return 'BALANCED';
}

function getNation(id: string, name: string): string {
  const n = name.toLowerCase();
  const i = id.toLowerCase();
  if (i.includes('beckenbauer') || n.includes('flick') || n.includes('klopp') || n.includes('nagelsmann') || n.includes('tuchel') || n.includes('kovac')) return 'Germany';
  if (i.includes('cruyff') || n.includes('koeman') || n.includes('rijkaard') || n.includes('kluivert') || n.includes('slot')) return 'Netherlands';
  if (i.includes('fabregas') || i.includes('alonso') || i.includes('arteta') || i.includes('xavi') || i.includes('enrique') || i.includes('delafuente') || i.includes('martinez')) return 'Spain';
  if (i.includes('capello') || i.includes('inzaghi') || i.includes('allegri') || i.includes('conte') || i.includes('pioli') || i.includes('spalletti') || i.includes('montella')) return 'Italy';
  if (i.includes('mourinho') || i.includes('amorim') || i.includes('fonseca')) return 'Portugal';
  if (i.includes('deschamps') || i.includes('vieira') || i.includes('wenger')) return 'France';
  if (i.includes('scaloni') || i.includes('simeone')) return 'Argentina';
  if (i.includes('zico')) return 'Brazil';
  if (i.includes('southgate') || i.includes('lampard') || i.includes('gerrard')) return 'England';
  if (i.includes('kompany')) return 'Belgium';
  if (i.includes('sty')) return 'South Korea';
  if (i.includes('ferguson')) return 'Scotland';
  return 'Spain';
}

function getLeague(id: string, name: string): string {
  const n = name.toLowerCase();
  const i = id.toLowerCase();
  if (i.includes('beckenbauer') || i.includes('cruyff') || i.includes('capello') || i.includes('rijkaard') || i.includes('zico') || i.includes('ferguson') || i.includes('wenger')) return 'Icon Legends';
  if (n.includes('guardiola') || n.includes('arteta') || n.includes('klopp') || n.includes('amorim') || n.includes('slot') || n.includes('ten hag') || n.includes('kompany')) return 'Premier League';
  if (n.includes('flick') || n.includes('alonso') || n.includes('simeone') || n.includes('xavi')) return 'La Liga';
  if (n.includes('inzaghi') || n.includes('allegri') || n.includes('conte') || n.includes('fabregas')) return 'Serie A';
  if (n.includes('tuchel') || n.includes('nagelsmann') || n.includes('kovac')) return 'Bundesliga';
  if (n.includes('deschamps') || n.includes('scaloni') || i.includes('sty')) return 'International';
  return 'Premier League';
}

// Transform all items
const mappedManagers: any[] = [];
const seenIds = new Set<string>();

for (const item of [...rawList, ...additionalManagers]) {
  if (seenIds.has(item.id)) continue;
  seenIds.add(item.id);

  const tacticalStyle = getTacticalStyle(item.teamPlaystyleProficiency, item.tacticalStyle);
  const nation = getNation(item.id, item.name);
  const league = getLeague(item.id, item.name);

  let avatarUrl = item.photo;
  if (avatarUrl && avatarUrl.startsWith('data/photos/')) {
    const filename = path.basename(avatarUrl);
    avatarUrl = `/managers/photos/${filename}`;
  }

  mappedManagers.push({
    id: item.id,
    name: item.name,
    tacticalStyle,
    league,
    nation,
    avatarUrl,
  });
}

console.log(`Successfully mapped ${mappedManagers.length} managers!`);

// Generate code string for managerConfig.ts
const codeContent = `import { ManagerMasterDTO, TacticalStyle } from '@game/shared-types';

export interface TacticalStyleModifierConfig {
  tacticalStyle: TacticalStyle;
  bonuses: Array<{ stat: 'pace' | 'shooting' | 'passing' | 'dribbling' | 'defense' | 'physical' | 'chemistry'; value: number; description?: string }>;
  penalties: Array<{ stat: 'pace' | 'shooting' | 'passing' | 'dribbling' | 'defense' | 'physical' | 'chemistry'; value: number; description?: string }>;
  preferredFormations: string[];
}

export const TACTICAL_STYLE_MODIFIERS: Record<TacticalStyle, TacticalStyleModifierConfig> = {
  POSSESSION: {
    tacticalStyle: 'POSSESSION',
    bonuses: [
      { stat: 'passing', value: 5, description: '+5 Team Passing' },
      { stat: 'dribbling', value: 3, description: '+3 Control & Dribbling' },
      { stat: 'chemistry', value: 5, description: '+5 Chemistry on 4-3-3 & 4-2-3-1' },
    ],
    penalties: [
      { stat: 'pace', value: -2, description: '-2 Pace (Patience over sprint)' },
    ],
    preferredFormations: ['4-3-3', '4-2-3-1'],
  },
  COUNTER_ATTACK: {
    tacticalStyle: 'COUNTER_ATTACK',
    bonuses: [
      { stat: 'pace', value: 5, description: '+5 Sprint Pace' },
      { stat: 'shooting', value: 3, description: '+3 Finishing' },
      { stat: 'chemistry', value: 5, description: '+5 Chemistry on 4-4-2 & 3-5-2' },
    ],
    penalties: [
      { stat: 'defense', value: -2, description: '-2 Defensive Shape' },
    ],
    preferredFormations: ['4-4-2', '3-5-2'],
  },
  DEFENSIVE: {
    tacticalStyle: 'DEFENSIVE',
    bonuses: [
      { stat: 'defense', value: 5, description: '+5 Defensive Tackle & Interception' },
      { stat: 'physical', value: 3, description: '+3 Physical Resistance' },
      { stat: 'chemistry', value: 5, description: '+5 Chemistry on 5-3-2' },
    ],
    penalties: [
      { stat: 'shooting', value: -3, description: '-3 Shot Accuracy' },
    ],
    preferredFormations: ['5-3-2'],
  },
  BALANCED: {
    tacticalStyle: 'BALANCED',
    bonuses: [
      { stat: 'passing', value: 1, description: '+1 All Team Attributes' },
      { stat: 'pace', value: 1, description: '+1 Pace' },
      { stat: 'defense', value: 1, description: '+1 Defense' },
    ],
    penalties: [],
    preferredFormations: ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '5-3-2'],
  },
};

export const DEFAULT_MASTER_MANAGERS: ManagerMasterDTO[] = ${JSON.stringify(
  mappedManagers.map((m) => ({
    ...m,
    bonuses: `__MOD_${m.tacticalStyle}_BONUS__`,
    penalties: `__MOD_${m.tacticalStyle}_PENALTY__`,
  })),
  null,
  2
)
  .replace(/"__MOD_POSSESSION_BONUS__"/g, 'TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses')
  .replace(/"__MOD_POSSESSION_PENALTY__"/g, 'TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties')
  .replace(/"__MOD_COUNTER_ATTACK_BONUS__"/g, 'TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses')
  .replace(/"__MOD_COUNTER_ATTACK_PENALTY__"/g, 'TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties')
  .replace(/"__MOD_DEFENSIVE_BONUS__"/g, 'TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses')
  .replace(/"__MOD_DEFENSIVE_PENALTY__"/g, 'TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties')
  .replace(/"__MOD_BALANCED_BONUS__"/g, 'TACTICAL_STYLE_MODIFIERS.BALANCED.bonuses')
  .replace(/"__MOD_BALANCED_PENALTY__"/g, 'TACTICAL_STYLE_MODIFIERS.BALANCED.penalties')};
`;

fs.writeFileSync('packages/game-config/src/managerConfig.ts', codeContent, 'utf-8');
console.log('Successfully updated packages/game-config/src/managerConfig.ts!');
