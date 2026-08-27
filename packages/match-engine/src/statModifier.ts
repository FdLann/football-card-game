import { PlayerCardDTO, TacticalStyle } from '@game/shared-types';
import { TACTICAL_STYLE_MODIFIERS } from '@game/game-config';

export interface ModifiedPlayerStats {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defense: number;
  physical: number;
  stamina: number;
}

export function computeModifiedPlayerStats(
  card: PlayerCardDTO,
  slotCode: string,
  chemistryScore: number,
  tacticalStyle: TacticalStyle,
  minute: number
): ModifiedPlayerStats {
  // Balanced 95% - 105% scaling from chemistry
  const chemMultiplier = 0.95 + (chemistryScore / 100) * 0.1;
  const isOutOfPosition = !slotCode.includes(card.position.toUpperCase()) && slotCode !== card.position.toUpperCase();
  const posMultiplier = isOutOfPosition ? 0.90 : 1.0;

  // Manager tactical style bonus/penalty
  const styleMod = TACTICAL_STYLE_MODIFIERS[tacticalStyle] || TACTICAL_STYLE_MODIFIERS.BALANCED;
  let paceBonus = 0;
  let shootingBonus = 0;
  let passingBonus = 0;
  let dribblingBonus = 0;
  let defenseBonus = 0;
  let physicalBonus = 0;

  styleMod.bonuses.forEach((b) => {
    if (b.stat === 'pace') paceBonus += b.value;
    if (b.stat === 'shooting') shootingBonus += b.value;
    if (b.stat === 'passing') passingBonus += b.value;
    if (b.stat === 'dribbling') dribblingBonus += b.value;
    if (b.stat === 'defense') defenseBonus += b.value;
    if (b.stat === 'physical') physicalBonus += b.value;
  });

  styleMod.penalties.forEach((p) => {
    if (p.stat === 'pace') paceBonus += p.value;
    if (p.stat === 'shooting') shootingBonus += p.value;
    if (p.stat === 'passing') passingBonus += p.value;
    if (p.stat === 'dribbling') dribblingBonus += p.value;
    if (p.stat === 'defense') defenseBonus += p.value;
    if (p.stat === 'physical') physicalBonus += p.value;
  });

  // Stamina decay factor over match minutes
  const staminaFactor = Math.max(0.75, 1 - (minute / 360) * (100 / card.stamina));

  const applyCalculations = (base: number, styleBonus: number) => {
    const total = (base + styleBonus) * chemMultiplier * posMultiplier * staminaFactor;
    return Math.max(1, Math.min(99, Math.round(total)));
  };

  return {
    pace: applyCalculations(card.pace, paceBonus),
    shooting: applyCalculations(card.shooting, shootingBonus),
    passing: applyCalculations(card.passing, passingBonus),
    dribbling: applyCalculations(card.dribbling, dribblingBonus),
    defense: applyCalculations(card.defense, defenseBonus),
    physical: applyCalculations(card.physical, physicalBonus),
    stamina: Math.max(1, Math.round(card.stamina * staminaFactor)),
  };
}
