import { z } from 'zod';

export const FormationPositionCategoryEnum = z.enum(['GK', 'DEF', 'MID', 'FWD']);
export type FormationPositionCategory = z.infer<typeof FormationPositionCategoryEnum>;

export const FormationPositionSlotSchema = z.object({
  code: z.string(),
  label: z.string(),
  category: FormationPositionCategoryEnum,
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
});
export type FormationPositionSlot = z.infer<typeof FormationPositionSlotSchema>;

export const FormationDefinitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  startingXI: z.array(FormationPositionSlotSchema).length(11),
});
export type FormationDefinition = z.infer<typeof FormationDefinitionSchema>;

export const SquadSlotAssignmentSchema = z.object({
  userCardId: z.string().min(1),
  positionCode: z.string(),
  slotIndex: z.number().int().min(0),
});
export type SquadSlotAssignment = z.infer<typeof SquadSlotAssignmentSchema>;

export const SaveSquadRequestSchema = z.object({
  squadId: z.string().min(1).optional(),
  name: z.string().min(1).max(50),
  formationId: z.string(),
  positions: z.array(SquadSlotAssignmentSchema),
});
export type SaveSquadRequest = z.infer<typeof SaveSquadRequestSchema>;

export const SquadValidationResultSchema = z.object({
  isValid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string()),
  outOfPositionCount: z.number().int().min(0),
});
export type SquadValidationResult = z.infer<typeof SquadValidationResultSchema>;

export type SquadFormationsResponse = { formations: FormationDefinition[] };
export type UserActiveSquadResponse = {
  squad: { id: string; name: string; formationId: string; userManagerId: string | null };
  positions: Array<{ userCardId: string; positionCode: string; slotIndex: number }>;
};
