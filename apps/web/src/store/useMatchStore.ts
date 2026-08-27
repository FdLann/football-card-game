import { create } from 'zustand';
import { MatchResult, MatchEventLog } from '@game/shared-types';

interface MatchStoreState {
  matchResult: MatchResult | null;
  currentMinuteIndex: number;
  isPlaying: boolean;
  playbackSpeed: number; // in ms per minute step
  isPendingDecision: boolean;
  activeDecisionLog: MatchEventLog | null;
  decisionOptions: string[];
  selectedDecisionHistory: Record<number, string>;
  isFinished: boolean;

  setMatchResult: (result: MatchResult) => void;
  play: () => void;
  pause: () => void;
  nextMinute: () => void;
  selectDecision: (decision: string) => void;
  resetMatch: () => void;
  setPlaybackSpeed: (speed: number) => void;
}

export const useMatchStore = create<MatchStoreState>((set, get) => ({
  matchResult: null,
  currentMinuteIndex: 0,
  isPlaying: false,
  playbackSpeed: 400,
  isPendingDecision: false,
  activeDecisionLog: null,
  decisionOptions: [],
  selectedDecisionHistory: {},
  isFinished: false,

  setMatchResult: (result: MatchResult) => {
    set({
      matchResult: result,
      currentMinuteIndex: 0,
      isPlaying: true,
      isPendingDecision: false,
      activeDecisionLog: null,
      decisionOptions: [],
      selectedDecisionHistory: {},
      isFinished: false,
    });
  },

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),

  setPlaybackSpeed: (speed: number) => set({ playbackSpeed: speed }),

  nextMinute: () => {
    const { matchResult, currentMinuteIndex, isPendingDecision } = get();
    if (!matchResult || isPendingDecision) return;

    if (currentMinuteIndex >= matchResult.eventLogs.length - 1) {
      set({ isPlaying: false, isFinished: true });
      return;
    }

    const nextIndex = currentMinuteIndex + 1;
    const currentLog = matchResult.eventLogs[nextIndex];

    // Trigger interactive decision prompt on key events (SHOOT, DRIBBLE, FREE_KICK) every ~15 minutes
    const isInteractiveMinute =
      (currentLog.event === 'SHOOT' || currentLog.event === 'DRIBBLE' || currentLog.event === 'FREE_KICK') &&
      nextIndex % 12 === 0;

    if (isInteractiveMinute) {
      const options =
        currentLog.event === 'SHOOT'
          ? ['Direct Power Shot', 'Curled Finesse Shot', 'Low Driven Shot']
          : currentLog.event === 'DRIBBLE'
          ? ['Skill Stepover Dribble', 'Speed Burst Sprint', 'Pass & Go Combo']
          : ['Direct Goal Shot', 'Cross into Penalty Box', 'Short Pass Routine'];

      set({
        currentMinuteIndex: nextIndex,
        isPlaying: false,
        isPendingDecision: true,
        activeDecisionLog: currentLog,
        decisionOptions: options,
      });
    } else {
      set({ currentMinuteIndex: nextIndex });
    }
  },

  selectDecision: (decision: string) => {
    const { currentMinuteIndex, selectedDecisionHistory } = get();
    set({
      isPendingDecision: false,
      activeDecisionLog: null,
      decisionOptions: [],
      selectedDecisionHistory: {
        ...selectedDecisionHistory,
        [currentMinuteIndex]: decision,
      },
      isPlaying: true,
    });
  },

  resetMatch: () =>
    set({
      matchResult: null,
      currentMinuteIndex: 0,
      isPlaying: false,
      isPendingDecision: false,
      activeDecisionLog: null,
      decisionOptions: [],
      selectedDecisionHistory: {},
      isFinished: false,
    }),
}));
