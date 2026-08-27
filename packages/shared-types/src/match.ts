import { z } from 'zod';
import { PlayerCardDTOSchema } from './entities.js';
import { TacticalStyleEnum } from './manager.js';

export const MatchEventTypeEnum = z.enum([
  'PASS',
  'DRIBBLE',
  'SHOOT',
  'CROSS',
  'TACKLE',
  'FREE_KICK',
  'YELLOW_CARD',
  'RED_CARD',
  'INJURY',
  'SUBSTITUTION',
  'LAST_ATTACK',
  'GOAL',
  'SAVE',
]);
export type MatchEventType = z.infer<typeof MatchEventTypeEnum>;

export const MatchEventLogSchema = z.object({
  minute: z.number().int().min(1).max(120),
  event: MatchEventTypeEnum,
  teamSide: z.enum(['HOME', 'AWAY']),
  attacker: z.string(), // Player Name or ID
  defender: z.string().optional(),
  decision: z.string().optional(), // e.g. "Direct Shot", "Short Pass", "High Cross"
  result: z.string(), // Description e.g. "GOAL! Top corner finish by J. Bellingham"
  isGoal: z.boolean().default(false),
});
export type MatchEventLog = z.infer<typeof MatchEventLogSchema>;

export const TeamInputSchema = z.object({
  teamName: z.string(),
  formationId: z.string(),
  tacticalStyle: TacticalStyleEnum.default('BALANCED'),
  chemistryScore: z.number().int().min(0).max(100).default(80),
  startingXI: z.array(z.object({
    positionCode: z.string(),
    card: PlayerCardDTOSchema,
  })),
});
export type TeamInput = z.infer<typeof TeamInputSchema>;

export const MatchInputSchema = z.object({
  seed: z.string(),
  homeTeam: TeamInputSchema,
  awayTeam: TeamInputSchema,
  maxMinutes: z.number().int().default(90),
});
export type MatchInput = z.infer<typeof MatchInputSchema>;

export const MatchResultSchema = z.object({
  seed: z.string(),
  homeScore: z.number().int().min(0),
  awayScore: z.number().int().min(0),
  winner: z.enum(['HOME', 'AWAY', 'DRAW']),
  totalShotsHome: z.number().int().min(0),
  totalShotsAway: z.number().int().min(0),
  totalPassesHome: z.number().int().min(0),
  totalPassesAway: z.number().int().min(0),
  possessionHomePct: z.number().int().min(0).max(100),
  possessionAwayPct: z.number().int().min(0).max(100),
  yellowCardsHome: z.number().int().min(0),
  yellowCardsAway: z.number().int().min(0),
  redCardsHome: z.number().int().min(0),
  redCardsAway: z.number().int().min(0),
  injuries: z.array(z.string()),
  eventLogs: z.array(MatchEventLogSchema),
});
export type MatchResult = z.infer<typeof MatchResultSchema>;
