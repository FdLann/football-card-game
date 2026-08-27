import { MatchEventLog, MatchResult } from '@game/shared-types';

export function calculateMatchResult(
  seed: string,
  eventLogs: MatchEventLog[],
  homeTeamName: string,
  awayTeamName: string
): MatchResult {
  let homeScore = 0;
  let awayScore = 0;
  let totalShotsHome = 0;
  let totalShotsAway = 0;
  let totalPassesHome = 0;
  let totalPassesAway = 0;
  let yellowCardsHome = 0;
  let yellowCardsAway = 0;
  let redCardsHome = 0;
  let redCardsAway = 0;
  let possessionHomeCount = 0;
  let possessionAwayCount = 0;

  const injuriesSet = new Set<string>();

  for (const log of eventLogs) {
    if (log.teamSide === 'HOME') {
      possessionHomeCount++;
      if (log.isGoal) homeScore++;
      if (log.event === 'SHOOT' || log.event === 'GOAL' || log.event === 'SAVE' || log.event === 'FREE_KICK') totalShotsHome++;
      if (log.event === 'PASS' || log.event === 'CROSS') totalPassesHome++;
      if (log.event === 'YELLOW_CARD') yellowCardsHome++;
      if (log.event === 'RED_CARD') redCardsHome++;
    } else {
      possessionAwayCount++;
      if (log.isGoal) awayScore++;
      if (log.event === 'SHOOT' || log.event === 'GOAL' || log.event === 'SAVE' || log.event === 'FREE_KICK') totalShotsAway++;
      if (log.event === 'PASS' || log.event === 'CROSS') totalPassesAway++;
      if (log.event === 'YELLOW_CARD') yellowCardsAway++;
      if (log.event === 'RED_CARD') redCardsAway++;
    }

    if (log.event === 'INJURY') {
      injuriesSet.add(log.attacker);
    }
  }

  const totalEvents = possessionHomeCount + possessionAwayCount || 1;
  const possessionHomePct = Math.round((possessionHomeCount / totalEvents) * 100);
  const possessionAwayPct = 100 - possessionHomePct;

  let winner: 'HOME' | 'AWAY' | 'DRAW' = 'DRAW';
  if (homeScore > awayScore) winner = 'HOME';
  else if (awayScore > homeScore) winner = 'AWAY';

  return {
    seed,
    homeScore,
    awayScore,
    winner,
    totalShotsHome,
    totalShotsAway,
    totalPassesHome,
    totalPassesAway,
    possessionHomePct,
    possessionAwayPct,
    yellowCardsHome,
    yellowCardsAway,
    redCardsHome,
    redCardsAway,
    injuries: Array.from(injuriesSet),
    eventLogs,
  };
}
