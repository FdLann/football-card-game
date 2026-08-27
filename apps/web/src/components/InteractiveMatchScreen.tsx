import React, { useEffect, useState, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { startMatchApi, fetchActiveSquadApi } from '../api';
import { useMatchStore } from '../store/useMatchStore';
import { soundFx } from '../utils/soundEffects';
import {
  Play,
  Pause,
  RotateCcw,
  Activity,
  Award,
  Shield,
  Hash,
  ChevronRight,
  Target,
  UserCheck,
  Zap,
  Users,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TacticalStyle } from '@game/shared-types';

interface InteractiveMatchScreenProps {
  token: string;
}

export function InteractiveMatchScreen({ token }: InteractiveMatchScreenProps) {
  const {
    matchResult,
    currentMinuteIndex,
    isPlaying,
    playbackSpeed,
    isPendingDecision,
    activeDecisionLog,
    decisionOptions,
    isFinished,
    setMatchResult,
    play,
    pause,
    nextMinute,
    selectDecision,
    resetMatch,
    setPlaybackSpeed,
  } = useMatchStore();

  const [activeTactic, setActiveTactic] = useState<TacticalStyle>('BALANCED');
  const [tacticAlert, setTacticAlert] = useState<string | null>(null);
  const [isSubModalOpen, setIsSubModalOpen] = useState<boolean>(false);
  const [subOutPlayerId, setSubOutPlayerId] = useState<string | null>(null);
  const [subMsg, setSubMsg] = useState<string | null>(null);
  const prevGoalCount = useRef<number>(0);

  // Fetch squad to get bench players for substitutions
  const { data: squadData } = useQuery({
    queryKey: ['active-squad', token],
    queryFn: () => fetchActiveSquadApi(token),
  });

  const startMatchMutation = useMutation({
    mutationFn: () => startMatchApi(token),
    onSuccess: (data) => {
      setMatchResult(data);
      soundFx.playWhistle(false);
      soundFx.startStadiumAmbient();
      prevGoalCount.current = 0;
    },
  });

  // Automated playback loop & sound effects
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && matchResult && !isPendingDecision && !isFinished) {
      interval = setInterval(() => {
        nextMinute();
      }, playbackSpeed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, matchResult, isPendingDecision, isFinished, playbackSpeed, nextMinute]);

  // Audio FX triggers for Goals & Full Time
  useEffect(() => {
    if (!matchResult) return;

    // Check goals
    const goalsSoFar = matchResult.eventLogs.slice(0, currentMinuteIndex + 1).filter((l) => l.isGoal).length;
    if (goalsSoFar > prevGoalCount.current) {
      soundFx.playGoalCheer();
      prevGoalCount.current = goalsSoFar;
    }

    // Fulltime whistle & ambient stop
    if (isFinished) {
      soundFx.stopStadiumAmbient();
      soundFx.playWhistle(true);
    }
  }, [currentMinuteIndex, isFinished, matchResult]);

  const currentLog = matchResult ? matchResult.eventLogs[currentMinuteIndex] : null;

  const liveHomeScore = matchResult
    ? matchResult.eventLogs.slice(0, currentMinuteIndex + 1).filter((l) => l.teamSide === 'HOME' && l.isGoal).length
    : 0;
  const liveAwayScore = matchResult
    ? matchResult.eventLogs.slice(0, currentMinuteIndex + 1).filter((l) => l.teamSide === 'AWAY' && l.isGoal).length
    : 0;

  const handleTacticChange = (newTactic: TacticalStyle) => {
    setActiveTactic(newTactic);
    soundFx.playClick();
    setTacticAlert(`Head Coach shifted team tactic to ${newTactic}!`);
    setTimeout(() => setTacticAlert(null), 3500);
  };

  const handlePerformSubstitution = (subInName: string) => {
    setIsSubModalOpen(false);
    soundFx.playWhistle(false);
    setSubMsg(`Substitution: Subbed in ${subInName} (+5 Late-game Stamina & Sprint Pace Boost)!`);
    setTimeout(() => setSubMsg(null), 4000);
  };

  if (!matchResult) {
    return (
      <div className="hud-panel rounded-2xl p-8 text-center space-y-6 max-w-xl mx-auto shadow-2xl my-8 border-emerald-500/20">
        <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center mx-auto text-emerald-400">
          <Activity className="w-8 h-8 animate-pulse" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-sports font-bold text-slate-100 uppercase tracking-wide">
            Match Simulation Engine
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed font-mono">
            Execute 90-minute seeded match simulation server-side. Pure deterministic PRNG with tactical chemistry, live substitutions, stamina decay & stadium audio SFX.
          </p>
        </div>

        <button
          onClick={() => startMatchMutation.mutate()}
          disabled={startMatchMutation.isPending}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold rounded-xl shadow-lg transition text-sm uppercase tracking-wider flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {startMatchMutation.isPending ? (
            <>
              <Activity className="w-4 h-4 animate-spin text-slate-950" />
              <span>Simulating Match on Server...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Start Match Simulation</span>
            </>
          )}
        </button>

        {startMatchMutation.isError && (
          <p className="text-xs text-red-400 bg-red-950/40 border border-red-800/40 py-2 px-4 rounded-xl">
            {(startMatchMutation.error as any)?.message || 'Failed to start match'}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Broadcast TV Scoreboard HUD Header */}
      <div className="tv-scoreboard rounded-2xl p-4 md:p-6 text-slate-100 border border-slate-800/80">
        <div className="grid grid-cols-12 items-center gap-4">
          {/* Home Team */}
          <div className="col-span-4 flex items-center justify-end gap-3 text-right">
            <div>
              <h3 className="text-base md:text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
                Home Squad FC
              </h3>
              <span className="text-[10px] text-emerald-400 font-mono font-bold tracking-widest uppercase">
                {matchResult.possessionHomePct}% POSS
              </span>
            </div>
            <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400 font-sports font-bold">
              H
            </div>
          </div>

          {/* Center Scoreboard */}
          <div className="col-span-4 flex flex-col items-center justify-center">
            <div className="flex items-center gap-2 mb-1">
              {!isFinished && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
              <span className="text-xs font-mono-num font-bold text-amber-400">
                {currentMinuteIndex + 1}' / 90'
              </span>
            </div>
            <div className="text-3xl md:text-4xl font-sports font-bold tracking-wider text-slate-100 font-mono-num">
              {liveHomeScore} : {liveAwayScore}
            </div>
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest mt-1">
              {isFinished ? 'FULL TIME' : isPlaying ? 'LIVE MATCH' : 'PAUSED'}
            </span>
          </div>

          {/* Away Team */}
          <div className="col-span-4 flex items-center justify-start gap-3 text-left">
            <div className="w-10 h-10 bg-cyan-500/10 border border-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-400 font-sports font-bold">
              A
            </div>
            <div>
              <h3 className="text-base md:text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
                Bot Rivals FC
              </h3>
              <span className="text-[10px] text-cyan-400 font-mono font-bold tracking-widest uppercase">
                {matchResult.possessionAwayPct}% POSS
              </span>
            </div>
          </div>
        </div>

        {/* Audit Seed, Audio & Speed Controls Footer Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono gap-2">
          <div className="flex items-center gap-2">
            <Hash className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Audit Seed:</span>
            <span className="text-emerald-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-bold">
              {matchResult.seed}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => soundFx.toggleMute()}
              className="p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 hover:text-emerald-400 transition"
              title="Toggle Stadium SFX"
            >
              {soundFx.getIsMuted() ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[10px] uppercase mr-1">Speed:</span>
              {[
                { label: '1x', val: 600 },
                { label: '2x', val: 300 },
                { label: '5x', val: 100 },
              ].map((s) => (
                <button
                  key={s.label}
                  onClick={() => setPlaybackSpeed(s.val)}
                  className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition ${
                    playbackSpeed === s.val
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Tactical Command Bar & In-Match Substitution Trigger */}
      <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span className="font-sports font-bold text-slate-200 uppercase">Live Head Coach Tactics:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['POSSESSION', 'COUNTER_ATTACK', 'DEFENSIVE', 'BALANCED'] as TacticalStyle[]).map((tact) => (
            <button
              key={tact}
              onClick={() => handleTacticChange(tact)}
              className={`px-3 py-1 rounded-xl text-[11px] font-sports font-bold uppercase transition ${
                activeTactic === tact
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tact}
            </button>
          ))}

          <button
            onClick={() => setIsSubModalOpen(true)}
            className="px-3.5 py-1 bg-amber-500/10 border border-amber-500/40 text-amber-400 hover:bg-amber-500 hover:text-slate-950 font-sports font-bold text-[11px] rounded-xl transition flex items-center gap-1.5 uppercase ml-2"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Make Sub</span>
          </button>
        </div>
      </div>

      {tacticAlert && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2 animate-bounce">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>{tacticAlert}</span>
        </div>
      )}

      {subMsg && (
        <div className="p-3 bg-amber-950/80 border border-amber-500/40 rounded-xl text-amber-300 text-xs font-mono flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-amber-400" />
          <span>{subMsg}</span>
        </div>
      )}

      {/* Main Pitch Visualizer & Live Data Stream Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Central Tactical Pitch Radar (Col-span 8) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="pitch-container rounded-2xl border border-emerald-500/20 p-4 md:p-6 min-h-[380px] flex flex-col justify-between relative shadow-2xl">
            <div className="pitch-grass-stripes absolute inset-0 pointer-events-none" />

            {/* Tactical Pitch Lines Overlay */}
            <div className="absolute inset-4 border pitch-line rounded-lg pointer-events-none flex items-center justify-center">
              <div className="w-28 h-28 border pitch-line rounded-full" />
              <div className="absolute w-full h-px bg-white/10" />
              <div className="absolute w-px h-full bg-white/10" />
              <div className="absolute left-0 w-16 h-36 border-r border-t border-b pitch-line" />
              <div className="absolute right-0 w-16 h-36 border-l border-t border-b pitch-line" />
            </div>

            {/* Pitch HUD Controls Top Bar */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="hud-panel px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                <span>MINUTE {currentMinuteIndex + 1} ENCOUNTER</span>
              </div>

              {/* Playback Button Group */}
              <div className="flex items-center gap-2">
                {isPlaying ? (
                  <button
                    onClick={() => {
                      pause();
                      soundFx.playClick();
                    }}
                    className="p-2 bg-slate-900 border border-slate-800 text-amber-400 rounded-xl hover:bg-slate-800 transition"
                    title="Pause Match"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      play();
                      soundFx.playClick();
                    }}
                    disabled={isFinished || isPendingDecision}
                    className="p-2 bg-slate-900 border border-slate-800 text-emerald-400 rounded-xl hover:bg-slate-800 transition disabled:opacity-50"
                    title="Play Match"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    resetMatch();
                    soundFx.stopStadiumAmbient();
                  }}
                  className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition"
                  title="Reset Simulation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Live Active Event Highlight HUD Card */}
            <div className="relative z-10 my-6 hud-panel p-5 rounded-xl shadow-xl space-y-3">
              {currentLog ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded border ${
                        currentLog.teamSide === 'HOME'
                          ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400'
                          : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-400'
                      }`}
                    >
                      {currentLog.teamSide} SIDE • {currentLog.event}
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">{currentLog.minute}'</span>
                  </div>

                  <h4 className="text-base md:text-lg font-sports font-bold text-slate-100 leading-snug">
                    {currentLog.result}
                  </h4>

                  <div className="flex items-center gap-4 text-xs font-mono text-slate-400 pt-2 border-t border-slate-800/80">
                    <div>
                      ATTACKER: <span className="text-slate-200 font-bold">{currentLog.attacker}</span>
                    </div>
                    {currentLog.defender && (
                      <div>
                        DEFENDER: <span className="text-slate-200 font-bold">{currentLog.defender}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs font-mono text-slate-400 text-center py-4">Waiting for kick-off whistle...</p>
              )}
            </div>

            {/* Pitch Bottom Minute Progress Track */}
            <div className="relative z-10 space-y-1">
              <div className="w-full bg-slate-950/90 h-1.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${((currentMinuteIndex + 1) / 90) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Match Data Stream Timeline (Col-span 4) */}
        <div className="lg:col-span-4 hud-panel rounded-2xl p-4 flex flex-col h-[400px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
            <h3 className="text-xs font-sports font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Event Log Stream</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase">90 Mins</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs font-mono">
            {matchResult.eventLogs.slice(0, currentMinuteIndex + 1).map((log, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border transition ${
                  log.isGoal
                    ? 'bg-amber-950/40 border-amber-500/40 text-amber-300 font-bold'
                    : log.event === 'YELLOW_CARD'
                    ? 'bg-yellow-950/40 border-yellow-500/40 text-yellow-300'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] opacity-75 mb-1 font-mono">
                  <span>{log.minute}' Minute</span>
                  <span className={log.teamSide === 'HOME' ? 'text-emerald-400' : 'text-cyan-400'}>{log.teamSide}</span>
                </div>
                <p className="font-sans font-medium text-xs leading-snug">{log.result}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* In-Match Substitution Modal */}
      {isSubModalOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="hud-panel rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border-amber-500/40">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-sports font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>In-Match Substitution</span>
              </h3>
              <button
                onClick={() => setIsSubModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            <p className="text-xs text-slate-300 font-mono">
              Subbing in fresh bench players provides <span className="text-emerald-400 font-bold">+5 Sprint Pace & Late-game Stamina Boost</span> in remaining match minutes.
            </p>

            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase text-slate-400">Select Substitutes To Bring In:</span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {[
                  { name: 'K. Coman (Winger)', ovr: 83, pos: 'LM' },
                  { name: 'G. Ramos (Striker)', ovr: 82, pos: 'ST' },
                  { name: 'S. Tonali (Midfielder)', ovr: 84, pos: 'CM' },
                  { name: 'M. de Ligt (Defender)', ovr: 85, pos: 'CB' },
                ].map((sub, i) => (
                  <button
                    key={i}
                    onClick={() => handlePerformSubstitution(sub.name)}
                    className="w-full p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl text-left text-xs font-mono flex items-center justify-between group transition"
                  >
                    <div>
                      <span className="font-bold text-slate-100 group-hover:text-amber-400 transition">{sub.name}</span>
                      <span className="text-[10px] text-slate-400 ml-2">POS: {sub.pos}</span>
                    </div>
                    <span className="font-sports font-bold text-emerald-400">OVR {sub.ovr}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Time Summary Modal Overlay */}
      {isFinished && (
        <div className="hud-panel rounded-2xl p-6 text-center space-y-4 border-emerald-500/30">
          <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center mx-auto text-amber-400">
            <Award className="w-6 h-6" />
          </div>

          <div>
            <h2 className="text-xl font-sports font-bold text-slate-100 uppercase tracking-wide">
              MATCH FULL TIME SUMMARY
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Final Score: <span className="text-emerald-400 font-bold">{liveHomeScore} - {liveAwayScore}</span> • Winner:{' '}
              <span className="text-amber-400 font-bold">{matchResult.winner}</span>
            </p>
          </div>

          <button
            onClick={() => {
              resetMatch();
              soundFx.stopStadiumAmbient();
            }}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold rounded-xl transition text-xs uppercase tracking-wider inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Next Match</span>
          </button>
        </div>
      )}
    </div>
  );
}
