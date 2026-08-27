import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from './store/useAuthStore';
import { fetchUserProfile } from './api';
import { AuthForm } from './components/AuthForm';
import { PlayerCollection } from './components/PlayerCollection';
import { ManagerCollection } from './components/ManagerCollection';
import { GachaStore } from './components/GachaStore';
import { SquadBuilder } from './components/SquadBuilder';
import { InteractiveMatchScreen } from './components/InteractiveMatchScreen';
import { MatchHistoryView } from './components/MatchHistoryView';
import { RewardsView } from './components/RewardsView';
import { MissionsView } from './components/MissionsView';
import { MultiplayerView } from './components/MultiplayerView';
import { BattlePassView } from './components/BattlePassView';
import { DivisionLadderScreen } from './components/DivisionLadderScreen';
import { TransferMarketScreen } from './components/TransferMarketScreen';
import { SbcScreen } from './components/SbcScreen';
import { PlayerEvolutionScreen } from './components/PlayerEvolutionScreen';
import { soundFx } from './utils/soundEffects';
import {
  Shield,
  Coins,
  Gem,
  LogOut,
  User as UserIcon,
  RefreshCw,
  Layers,
  ShoppingBag,
  Users,
  Award,
  Zap,
  Clock,
  Gift,
  Trophy,
  Swords,
  Crown,
  ShoppingCart,
  Flame,
  Volume2,
  VolumeX,
} from 'lucide-react';

export function App() {
  const { user, token, isLoading: isAuthLoading, logout, initAuth } = useAuthStore();
  const [activeTab, setActiveTab] = useState<
    'squad' | 'match' | 'pvp' | 'division' | 'market' | 'sbc' | 'training' | 'battlepass' | 'missions' | 'rewards' | 'history' | 'collection' | 'managers' | 'gacha'
  >('squad');

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Fetch protected profile data via TanStack Query when authenticated
  const {
    data: profile,
    isLoading: isProfileLoading,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: ['profile', token],
    queryFn: () => fetchUserProfile(token!),
    enabled: !!token,
    refetchInterval: 15000,
  });

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-slate-100 flex items-center justify-center font-mono">
        <div className="flex items-center gap-3 text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
          <span className="text-xs">Restoring Session...</span>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated View -> Auth Screen
  if (!user || !token) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-slate-100 flex flex-col items-center justify-center p-6">
        <AuthForm />
      </div>
    );
  }

  const walletBalances = profile?.wallet || { coins: 1000, gems: 50 };

  // 2. Authenticated Protected View -> Sports Data Dashboard
  return (
    <div className="min-h-screen bg-[#0b0e14] text-slate-100 flex flex-col font-sans">
      {/* Top TV Broadcast Navbar */}
      <header className="border-b border-slate-800/80 bg-[#0f141c]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-sports font-bold tracking-wide uppercase text-slate-100 leading-none">
                Football Card Strategy
              </h1>
              <span className="text-[9px] font-mono text-emerald-400 tracking-wider uppercase">
                Sports Broadcast Analytics HUD
              </span>
            </div>
          </div>

          {/* User Currency & Actions */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/20 px-3 py-1 rounded-xl">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-mono-num font-bold text-amber-300">
                {walletBalances.coins.toLocaleString()}
              </span>
              <span className="text-[9px] font-mono text-amber-500/80 uppercase">Coins</span>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 border border-cyan-500/20 px-3 py-1 rounded-xl">
              <Gem className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-mono-num font-bold text-cyan-300">
                {walletBalances.gems.toLocaleString()}
              </span>
              <span className="text-[9px] font-mono text-cyan-500/80 uppercase">Gems</span>
            </div>

            <button
              onClick={() => soundFx.toggleMute()}
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 hover:bg-slate-900 text-slate-300 border border-slate-800 rounded-xl transition text-xs font-mono"
              title="Toggle Stadium SFX Audio"
            >
              {soundFx.getIsMuted() ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{soundFx.getIsMuted() ? 'Muted' : 'SFX On'}</span>
            </button>

            <button
              onClick={() => logout()}
              className="flex items-center gap-1.5 px-3 py-1 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 rounded-xl transition text-xs font-mono"
              title="Logout Session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 space-y-6">
        {/* Welcome Head Coach Profile Card */}
        <div className="hud-panel rounded-2xl p-4 md:p-5 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-emerald-400 text-lg font-sports font-bold shadow">
                {profile?.username ? profile.username[0].toUpperCase() : <UserIcon className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-base font-sports font-bold text-slate-100 flex items-center gap-2 uppercase tracking-wide">
                  <span>{profile?.username || user.username}</span>
                  <span className="px-2 py-0.5 text-[9px] font-mono bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded">
                    HEAD COACH
                  </span>
                </h2>
                <p className="text-[11px] font-mono text-slate-400 flex items-center gap-2">
                  <span>{user.email}</span>
                  <span>•</span>
                  <span>ID: {user.id}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => refetchProfile()}
              disabled={isProfileLoading}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition text-xs font-mono flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isProfileLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Balance</span>
            </button>
          </div>
        </div>

        {/* Feature Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-2">
          {[
            { id: 'squad', label: 'Squad Builder', icon: Users },
            { id: 'division', label: 'Division Rivals', icon: Trophy },
            { id: 'market', label: 'Transfer Market', icon: ShoppingCart },
            { id: 'sbc', label: 'SBC Hub', icon: Layers },
            { id: 'training', label: 'Training', icon: Flame },
            { id: 'match', label: 'Play Match', icon: Zap },
            { id: 'pvp', label: 'Multiplayer PvP', icon: Swords },
            { id: 'battlepass', label: 'Battle Pass', icon: Crown },
            { id: 'missions', label: 'Missions', icon: Trophy },
            { id: 'rewards', label: 'Ledger Audit', icon: Gift },
            { id: 'history', label: 'Match History', icon: Clock },
            { id: 'collection', label: 'Cards', icon: Layers },
            { id: 'managers', label: 'Managers', icon: Award },
            { id: 'gacha', label: 'Pack Store', icon: ShoppingBag },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-sports font-bold uppercase tracking-wider transition ${
                  isActive
                    ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 shadow-sm'
                    : 'hud-panel text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab View */}
        {activeTab === 'squad' ? (
          <SquadBuilder token={token} />
        ) : activeTab === 'division' ? (
          <DivisionLadderScreen token={token} />
        ) : activeTab === 'market' ? (
          <TransferMarketScreen token={token} userWallet={walletBalances} />
        ) : activeTab === 'sbc' ? (
          <SbcScreen token={token} />
        ) : activeTab === 'training' ? (
          <PlayerEvolutionScreen token={token} userWallet={walletBalances} />
        ) : activeTab === 'match' ? (
          <InteractiveMatchScreen token={token} />
        ) : activeTab === 'pvp' ? (
          <MultiplayerView token={token} />
        ) : activeTab === 'battlepass' ? (
          <BattlePassView token={token} />
        ) : activeTab === 'missions' ? (
          <MissionsView token={token} />
        ) : activeTab === 'rewards' ? (
          <RewardsView token={token} />
        ) : activeTab === 'history' ? (
          <MatchHistoryView token={token} />
        ) : activeTab === 'collection' ? (
          <PlayerCollection token={token} />
        ) : activeTab === 'managers' ? (
          <ManagerCollection token={token} />
        ) : (
          <GachaStore token={token} userWallet={walletBalances} />
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-3 text-center text-[11px] font-mono text-slate-500">
        Football Card Strategy Game — Sports Data Analytics & Match Broadcast UI
      </footer>
    </div>
  );
}
