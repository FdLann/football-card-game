import { MatchEventType } from '@game/shared-types';
import { SeededRNG } from './rng.js';

export interface GeneratedEventProposal {
  eventType: MatchEventType;
  attackingTeamSide: 'HOME' | 'AWAY';
  decision: string;
}

export function generateEventProposal(
  minute: number,
  maxMinutes: number,
  currentPossession: 'HOME' | 'AWAY',
  rng: SeededRNG
): GeneratedEventProposal {
  const roll = rng.nextFloat();
  const attackingTeamSide = currentPossession;

  if (minute === maxMinutes) {
    return {
      eventType: 'LAST_ATTACK',
      attackingTeamSide,
      decision: 'Final Desperate Attack',
    };
  }

  // Injury chance (1.5%)
  if (roll < 0.015) {
    return {
      eventType: 'INJURY',
      attackingTeamSide,
      decision: 'Player Collision Injury',
    };
  }

  // Free kick chance (5%)
  if (roll < 0.065) {
    return {
      eventType: 'FREE_KICK',
      attackingTeamSide,
      decision: 'Set Piece Direct Free Kick',
    };
  }

  // Shoot chance (18%)
  if (roll < 0.245) {
    return {
      eventType: 'SHOOT',
      attackingTeamSide,
      decision: 'Direct Shot on Target',
    };
  }

  // Cross chance (15%)
  if (roll < 0.395) {
    return {
      eventType: 'CROSS',
      attackingTeamSide,
      decision: 'High Wing Cross into Box',
    };
  }

  // Dribble chance (25%)
  if (roll < 0.645) {
    return {
      eventType: 'DRIBBLE',
      attackingTeamSide,
      decision: 'Skill Dribble Past Defender',
    };
  }

  // Pass (Remaining ~35.5%)
  return {
    eventType: 'PASS',
    attackingTeamSide,
    decision: 'Through Ball Pass',
  };
}
