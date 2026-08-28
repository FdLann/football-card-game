import { ManagerMasterDTO, TacticalStyle } from '@game/shared-types';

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

export const DEFAULT_MASTER_MANAGERS: ManagerMasterDTO[] = [
  {
    "id": "starter_coach",
    "name": "Standard Coach (Starter)",
    "tacticalStyle": "BALANCED",
    "league": "Starter League",
    "nation": "Universal",
    "avatarUrl": "/managers/photos/starter.png",
    "bonuses": [
      { "stat": "passing", "value": 1, "description": "+1 Team Passing (Basic Starter Coach)" },
      { "stat": "pace", "value": 1, "description": "+1 Team Pace" }
    ],
    "penalties": []
  },
  {
    "id": "cfabregas",
    "name": "Cesc Fabregas",
    "tacticalStyle": "POSSESSION",
    "league": "Serie A",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/fabregas.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "fcapello",
    "name": "Fabio Capello",
    "tacticalStyle": "DEFENSIVE",
    "league": "Icon Legends",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/capello.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "ramorim",
    "name": "Ruben Amorim",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Portugal",
    "avatarUrl": "/managers/photos/amorim.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "jmourinho1",
    "name": "José Mourinho",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Portugal",
    "avatarUrl": "/managers/photos/mourinho1.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "xalonso1",
    "name": "Xabi Alonso",
    "tacticalStyle": "POSSESSION",
    "league": "La Liga",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/alonso1.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "xalonso2",
    "name": "Xabi Alonso",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "La Liga",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/alonso2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "hflick1",
    "name": "Hansi Flick",
    "tacticalStyle": "POSSESSION",
    "league": "La Liga",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/flick1.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "rmartinez",
    "name": "R. Martinez",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/martinez.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "pkluivert",
    "name": "P. Kluivert",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/kluivert.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "rkoeman1",
    "name": "Ronald Koeman",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/koeman1.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "pguardiola",
    "name": "Pep Guardiola",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/guardiola.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "mallegri",
    "name": "M. Allegri",
    "tacticalStyle": "DEFENSIVE",
    "league": "Serie A",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/allegri.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "marteta1",
    "name": "Mikel Arteta",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/arteta1.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "laroman",
    "name": "Luis A. Roman",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/nophoto.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "jmourinho2",
    "name": "José Mourinho",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Portugal",
    "avatarUrl": "/managers/photos/mourinho2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "rgarcia",
    "name": "Rudi Garcia",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/rgarcia.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "marteta2",
    "name": "Mikel Arteta",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/arteta2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "marteta3",
    "name": "Mikel Arteta",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/arteta3.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "inzaghi",
    "name": "Simone Inzaghi",
    "tacticalStyle": "DEFENSIVE",
    "league": "Serie A",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/inzaghi1.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "lspalletti",
    "name": "L. Spalletti",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/spalletti.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "gasperini",
    "name": "G. P. Gasperini",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/gasperini.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "lscaloni",
    "name": "L. Scaloni",
    "tacticalStyle": "POSSESSION",
    "league": "International",
    "nation": "Argentina",
    "avatarUrl": "/managers/photos/scaloni.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "deschamps",
    "name": "D. Deschamps",
    "tacticalStyle": "DEFENSIVE",
    "league": "International",
    "nation": "France",
    "avatarUrl": "/managers/photos/deschamps.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "lampard",
    "name": "Frank Lampard",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "England",
    "avatarUrl": "/managers/photos/lampard.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "rijkaard1",
    "name": "Frank Rijkaard",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Icon Legends",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/rijkaard1.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "rijkaard2",
    "name": "Frank Rijkaard",
    "tacticalStyle": "POSSESSION",
    "league": "Icon Legends",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/rijkaard2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "cvalbuena",
    "name": "Cristo Valbuena",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/nophoto.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "inzaghi2",
    "name": "Simone Inzaghi",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Serie A",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/inzaghi2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "gattuso",
    "name": "Gennaro Gattuso",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/gattuso.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "beckenbauer",
    "name": "F. Beckenbauer",
    "tacticalStyle": "DEFENSIVE",
    "league": "Icon Legends",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/beckenbauer.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "dstojkovic",
    "name": "D. Stojkovic",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/stojkovic.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "ldelafuente",
    "name": "L. de la Fuente",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/delafuente.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "ohenrique",
    "name": "O. Henriques",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/ohenrique.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "etenhag",
    "name": "Erik ten Hag",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/etenhag.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "pguardiola2",
    "name": "Pep Guardiola",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/guardiola2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "xavi",
    "name": "Xavi",
    "tacticalStyle": "POSSESSION",
    "league": "La Liga",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/xavi.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "pioli",
    "name": "Stefano Pioli",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/pioli.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "tuchel",
    "name": "Thomas Tuchel",
    "tacticalStyle": "DEFENSIVE",
    "league": "Bundesliga",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/tuchel.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "zico",
    "name": "Zico",
    "tacticalStyle": "POSSESSION",
    "league": "Icon Legends",
    "nation": "Brazil",
    "avatarUrl": "/managers/photos/zico.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "rmartinez2",
    "name": "R. Martinez",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/martinez2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "montella",
    "name": "V. Montella",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/montella.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "southgate",
    "name": "G. Southgate",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "England",
    "avatarUrl": "/managers/photos/southgate.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "gerrard",
    "name": "Steven Gerrard",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "England",
    "avatarUrl": "/managers/photos/gerrard.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "vieira",
    "name": "Patrick Vieira",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "France",
    "avatarUrl": "/managers/photos/vieira.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "hflick2",
    "name": "Hansi Flick",
    "tacticalStyle": "POSSESSION",
    "league": "La Liga",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/flick2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "fonseca",
    "name": "Paulo Fonseca",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Portugal",
    "avatarUrl": "/managers/photos/fonseca.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "rkoeman2",
    "name": "Ronald Koeman",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/koeman2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "ramorim2",
    "name": "Ruben Amorim",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Portugal",
    "avatarUrl": "/managers/photos/amorim2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "kompany",
    "name": "Vincent Kompany",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Belgium",
    "avatarUrl": "/managers/photos/kompany.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "solbakken",
    "name": "Ståle Solbakken",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/solbakken.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "cruyff",
    "name": "Johan Cruyff",
    "tacticalStyle": "POSSESSION",
    "league": "Icon Legends",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/cruyff.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "buruk",
    "name": "Okan Buruk",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/buruk.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "xalonso3",
    "name": "Xabi Alonso",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "La Liga",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/alonso3.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "klopp",
    "name": "Jürgen Klopp",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/klopp.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "kovac",
    "name": "Niko Kovač",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/kovac.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "chivu",
    "name": "Cristian Chivu",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/chivu.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "beckenbauer2",
    "name": "F. Beckenbauer",
    "tacticalStyle": "DEFENSIVE",
    "league": "Icon Legends",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/beckenbauer2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "cruyff2",
    "name": "Johan Cruyff",
    "tacticalStyle": "POSSESSION",
    "league": "Icon Legends",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/cruyff2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "martinez3",
    "name": "R. Martinez",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "/managers/photos/martinez3.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "tuchel2",
    "name": "Thomas Tuchel",
    "tacticalStyle": "POSSESSION",
    "league": "Bundesliga",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/tuchel2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "montella2",
    "name": "V. Montella",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Premier League",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/montella2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "nagelsmann",
    "name": "J. Nagelsmann",
    "tacticalStyle": "DEFENSIVE",
    "league": "Bundesliga",
    "nation": "Germany",
    "avatarUrl": "/managers/photos/nagelsmann.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "rkoeman3",
    "name": "Ronald Koeman",
    "tacticalStyle": "DEFENSIVE",
    "league": "Premier League",
    "nation": "Netherlands",
    "avatarUrl": "/managers/photos/koeman3.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.DEFENSIVE.penalties
  },
  {
    "id": "deschamps2",
    "name": "D. Deschamps",
    "tacticalStyle": "POSSESSION",
    "league": "International",
    "nation": "France",
    "avatarUrl": "/managers/photos/deschamps2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "conte",
    "name": "Antonio Conte",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Serie A",
    "nation": "Italy",
    "avatarUrl": "/managers/photos/conte.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "lampard2",
    "name": "Frank Lampard",
    "tacticalStyle": "POSSESSION",
    "league": "Premier League",
    "nation": "England",
    "avatarUrl": "/managers/photos/lampard2.png",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  },
  {
    "id": "sferguson",
    "name": "Sir Alex Ferguson",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "Icon Legends",
    "nation": "Scotland",
    "avatarUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Sir_Alex_Ferguson_2012.jpg/400px-Sir_Alex_Ferguson_2012.jpg",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "cancelotti",
    "name": "Carlo Ancelotti",
    "tacticalStyle": "BALANCED",
    "league": "Premier League",
    "nation": "Spain",
    "avatarUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Carlo_Ancelotti_2016.jpg/400px-Carlo_Ancelotti_2016.jpg",
    "bonuses": TACTICAL_STYLE_MODIFIERS.BALANCED.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.BALANCED.penalties
  },
  {
    "id": "sty",
    "name": "Shin Tae-yong",
    "tacticalStyle": "COUNTER_ATTACK",
    "league": "International",
    "nation": "South Korea",
    "avatarUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Shin_Tae-yong.jpg/400px-Shin_Tae-yong.jpg",
    "bonuses": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.COUNTER_ATTACK.penalties
  },
  {
    "id": "awenger",
    "name": "Arsène Wenger",
    "tacticalStyle": "POSSESSION",
    "league": "Icon Legends",
    "nation": "France",
    "avatarUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Arsene_Wenger_2015.jpg/400px-Arsene_Wenger_2015.jpg",
    "bonuses": TACTICAL_STYLE_MODIFIERS.POSSESSION.bonuses,
    "penalties": TACTICAL_STYLE_MODIFIERS.POSSESSION.penalties
  }
];
