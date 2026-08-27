import { z } from 'zod';
import { TacticalStyleEnum, TacticalStyle } from './entities.js';

export { TacticalStyleEnum, TacticalStyle };

export const StatModifierSchema = z.object({
  stat: z.enum(['pace', 'shooting', 'passing', 'dribbling', 'defense', 'physical', 'chemistry']),
  value: z.number().int(),
  description: z.string().optional(),
});
export type StatModifier = z.infer<typeof StatModifierSchema>;

export const ManagerMasterDTOSchema = z.object({
  id: z.string(),
  name: z.string(),
  tacticalStyle: TacticalStyleEnum,
  league: z.string(),
  nation: z.string(),
  avatarUrl: z.string().nullable().optional(),
  bonuses: z.array(StatModifierSchema),
  penalties: z.array(StatModifierSchema),
  createdAt: z.string().optional(),
});
export type ManagerMasterDTO = z.infer<typeof ManagerMasterDTOSchema>;

export const UserManagerDTOSchema = z.object({
  id: z.string(),
  userId: z.string(),
  masterManagerId: z.string(),
  acquiredAt: z.string(),
  master: ManagerMasterDTOSchema,
});
export type UserManagerDTO = z.infer<typeof UserManagerDTOSchema>;

export const AssignManagerRequestSchema = z.object({
  squadId: z.string().uuid().optional(),
  userManagerId: z.string().uuid().nullable(),
});
export type AssignManagerRequest = z.infer<typeof AssignManagerRequestSchema>;
