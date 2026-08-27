import { describe, it, expect } from 'vitest';
import { generateEventProposal } from './eventGenerator.js';
import { SeededRNG } from './rng.js';

describe('eventGenerator Module Tests', () => {
  it('should generate LAST_ATTACK at final minute', () => {
    const rng = new SeededRNG('final_min');
    const proposal = generateEventProposal(90, 90, 'HOME', rng);

    expect(proposal.eventType).toBe('LAST_ATTACK');
    expect(proposal.attackingTeamSide).toBe('HOME');
  });

  it('should generate valid proposal event types throughout match', () => {
    const rng = new SeededRNG('proposal_test');
    const proposal = generateEventProposal(45, 90, 'AWAY', rng);

    expect(['PASS', 'DRIBBLE', 'SHOOT', 'CROSS', 'FREE_KICK', 'INJURY']).toContain(proposal.eventType);
    expect(proposal.attackingTeamSide).toBe('AWAY');
  });
});
