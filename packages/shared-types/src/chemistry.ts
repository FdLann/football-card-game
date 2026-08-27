import { z } from 'zod';

export const ChemistryFactorEnum = z.enum([
  'POSITION',
  'FORMATION',
  'PLAYSTYLE',
  'MANAGER',
  'COMPATIBILITY',
]);
export type ChemistryFactor = z.infer<typeof ChemistryFactorEnum>;

export const ChemistryBreakdownItemSchema = z.object({
  factor: ChemistryFactorEnum,
  points: z.number().int(),
  description: z.string(),
});
export type ChemistryBreakdownItem = z.infer<typeof ChemistryBreakdownItemSchema>;

export const SquadChemistrySummarySchema = z.object({
  positionScore: z.number().int(),
  formationScore: z.number().int(),
  playstyleScore: z.number().int(),
  managerScore: z.number().int(),
  compatibilityScore: z.number().int(),
});
export type SquadChemistrySummary = z.infer<typeof SquadChemistrySummarySchema>;

export const SquadChemistryResultSchema = z.object({
  totalChemistry: z.number().int().min(0).max(100),
  rawScore: z.number().int(),
  maxScore: z.number().int(),
  breakdown: z.array(ChemistryBreakdownItemSchema),
  summary: SquadChemistrySummarySchema,
});
export type SquadChemistryResult = z.infer<typeof SquadChemistryResultSchema>;
