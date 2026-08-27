import { MatchEventLog, PlayerCardDTO } from '@game/shared-types';
import { SeededRNG } from './rng.js';
import { computeModifiedPlayerStats } from './statModifier.js';
import { GeneratedEventProposal } from './eventGenerator.js';

export interface ResolutionContext {
  minute: number;
  proposal: GeneratedEventProposal;
  attackerSlot: { positionCode: string; card: PlayerCardDTO };
  defenderSlot: { positionCode: string; card: PlayerCardDTO };
  goalkeeperSlot: { positionCode: string; card: PlayerCardDTO };
  attackerChemistry: number;
  defenderChemistry: number;
  attackerStyle: any;
  defenderStyle: any;
  rng: SeededRNG;
}

export interface EventResolutionResult {
  log: MatchEventLog;
  isGoal: boolean;
  changePossession: boolean;
  yellowCardPlayer?: string;
  redCardPlayer?: string;
  injuryPlayer?: string;
}

export function resolveEvent(ctx: ResolutionContext): EventResolutionResult {
  const { minute, proposal, attackerSlot, defenderSlot, goalkeeperSlot, attackerChemistry, defenderChemistry, attackerStyle, defenderStyle, rng } = ctx;

  const attStats = computeModifiedPlayerStats(attackerSlot.card, attackerSlot.positionCode, attackerChemistry, attackerStyle, minute);
  const defStats = computeModifiedPlayerStats(defenderSlot.card, defenderSlot.positionCode, defenderChemistry, defenderStyle, minute);
  const gkStats = computeModifiedPlayerStats(goalkeeperSlot.card, goalkeeperSlot.positionCode, defenderChemistry, defenderStyle, minute);

  const attName = attackerSlot.card.name;
  const defName = defenderSlot.card.name;
  const gkName = goalkeeperSlot.card.name;

  switch (proposal.eventType) {
    case 'SHOOT':
    case 'LAST_ATTACK': {
      // Realistic conversion rate: ~10% to 18% of shots yield goals
      const shotQuality = attStats.shooting * 0.7 + attStats.pace * 0.2 + rng.nextInt(-25, 25);
      const gkDefense = gkStats.defense * 0.9 + gkStats.physical * 0.2 + rng.nextInt(-15, 30);

      const isGoal = shotQuality > gkDefense + 18;

      if (isGoal) {
        return {
          log: {
            minute,
            event: 'GOAL',
            teamSide: proposal.attackingTeamSide,
            attacker: attName,
            defender: gkName,
            decision: proposal.decision,
            result: `GOAL! Outstanding finish by ${attName} past ${gkName}!`,
            isGoal: true,
          },
          isGoal: true,
          changePossession: true,
        };
      } else {
        return {
          log: {
            minute,
            event: 'SAVE',
            teamSide: proposal.attackingTeamSide,
            attacker: attName,
            defender: gkName,
            decision: proposal.decision,
            result: `SAVED! ${gkName} makes a crucial save from ${attName}'s shot!`,
            isGoal: false,
          },
          isGoal: false,
          changePossession: true,
        };
      }
    }

    case 'DRIBBLE': {
      const dribblePower = attStats.dribbling * 0.7 + attStats.pace * 0.3 + rng.nextInt(-15, 15);
      const tacklePower = defStats.defense * 0.7 + defStats.physical * 0.3 + rng.nextInt(-15, 15);

      if (dribblePower >= tacklePower) {
        return {
          log: {
            minute,
            event: 'DRIBBLE',
            teamSide: proposal.attackingTeamSide,
            attacker: attName,
            defender: defName,
            decision: proposal.decision,
            result: `${attName} brilliantly dribbles past ${defName}!`,
            isGoal: false,
          },
          isGoal: false,
          changePossession: false,
        };
      } else {
        const isFoul = rng.nextFloat() < 0.12;
        if (isFoul) {
          const isYellow = rng.nextFloat() < 0.25;
          return {
            log: {
              minute,
              event: isYellow ? 'YELLOW_CARD' : 'TACKLE',
              teamSide: proposal.attackingTeamSide,
              attacker: attName,
              defender: defName,
              decision: 'Foul Tackle',
              result: isYellow
                ? `YELLOW CARD! Harsh tackle by ${defName} on ${attName}!`
                : `Foul by ${defName} on ${attName}. Free kick awarded.`,
              isGoal: false,
            },
            isGoal: false,
            changePossession: false,
            yellowCardPlayer: isYellow ? defName : undefined,
          };
        }

        return {
          log: {
            minute,
            event: 'TACKLE',
            teamSide: proposal.attackingTeamSide,
            attacker: attName,
            defender: defName,
            decision: proposal.decision,
            result: `Clean tackle by ${defName} to strip the ball from ${attName}!`,
            isGoal: false,
          },
          isGoal: false,
          changePossession: true,
        };
      }
    }

    case 'FREE_KICK': {
      const fkPower = attStats.shooting * 0.8 + attStats.passing * 0.2 + rng.nextInt(-20, 20);
      const gkDef = gkStats.defense * 0.9 + rng.nextInt(-15, 25);
      const isGoal = fkPower > gkDef + 25;

      if (isGoal) {
        return {
          log: {
            minute,
            event: 'GOAL',
            teamSide: proposal.attackingTeamSide,
            attacker: attName,
            defender: gkName,
            decision: proposal.decision,
            result: `GOAL! Sensational free kick top-corner by ${attName}!`,
            isGoal: true,
          },
          isGoal: true,
          changePossession: true,
        };
      }

      return {
        log: {
          minute,
          event: 'FREE_KICK',
          teamSide: proposal.attackingTeamSide,
          attacker: attName,
          defender: gkName,
          decision: proposal.decision,
          result: `Free kick by ${attName} hit the wall or caught by ${gkName}.`,
          isGoal: false,
        },
        isGoal: false,
        changePossession: true,
      };
    }

    case 'INJURY': {
      return {
        log: {
          minute,
          event: 'INJURY',
          teamSide: proposal.attackingTeamSide,
          attacker: attName,
          decision: 'Stamina Strain',
          result: `${attName} is down with a muscle strain and requires medical treatment.`,
          isGoal: false,
        },
        isGoal: false,
        changePossession: false,
        injuryPlayer: attName,
      };
    }

    case 'CROSS':
    case 'PASS':
    default: {
      const passPower = attStats.passing * 0.7 + attStats.dribbling * 0.3 + rng.nextInt(-15, 15);
      const interceptPower = defStats.defense * 0.7 + defStats.pace * 0.3 + rng.nextInt(-15, 15);
      const success = passPower >= interceptPower - 5;

      return {
        log: {
          minute,
          event: proposal.eventType,
          teamSide: proposal.attackingTeamSide,
          attacker: attName,
          defender: defName,
          decision: proposal.decision,
          result: success
            ? `Accurate ${proposal.eventType.toLowerCase()} from ${attName} to maintain buildup.`
            : `Intercepted! ${defName} cuts out the ${proposal.eventType.toLowerCase()} from ${attName}.`,
          isGoal: false,
        },
        isGoal: false,
        changePossession: !success,
      };
    }
  }
}
