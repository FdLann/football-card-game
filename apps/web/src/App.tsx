import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from './store/useAuthStore';
import { fetchUserProfile, fetchHealth } from './api';
import { AuthForm } from './components/AuthForm';
import { PlayerCollection } from './components/PlayerCollection';
import {
  Shield,
  Coins,
  Gem,
  LogOut,
  User as UserIcon,
  Database,
  Server,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  Layers,
} from 'lucide-react';

export function App() {
  const { user, token, isLoading: isAuthLoading, logout, initAuth } = useAuthStore();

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

  // Fetch health check
  const { data: healthData } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    refetchInterval: 10000,
  });

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
          <span className="text-sm font-medium">Restoring Session...</span>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated View -> Auth Screen
  if (!user || !token) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
        <AuthForm />
      </div>
    );
  }

  // 2. Authenticated Protected View -> Manager Dashboard + Player Collection
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 leading-tight">Football Card Strategy</h1>
              <span className="text-[10px] text-emerald-400 font-semibold tracking-wide uppercase">
                FASE 3 Player Cards & Collection
              </span>
            </div>
          </div>

          {/* User Currency & Actions */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/20 px-3 py-1.5 rounded-xl shadow-inner">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-300">
                {profile?.wallet.coins.toLocaleString() ?? '...'}
              </span>
              <span className="text-[10px] text-amber-500/80 uppercase font-semibold">Coins</span>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 border border-cyan-500/20 px-3 py-1.5 rounded-xl shadow-inner">
              <Gem className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-cyan-300">
                {profile?.wallet.gems.toLocaleString() ?? '...'}
              </span>
              <span className="text-[10px] text-cyan-500/80 uppercase font-semibold">Gems</span>
            </div>

            <button
              onClick={() => logout()}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 rounded-xl transition text-xs font-medium"
              title="Logout Session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-8">
        {/* Welcome Profile Header Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-700 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-emerald-950">
                {profile?.username ? profile.username[0].toUpperCase() : <UserIcon className="w-6 h-6" />}
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-100 flex items-center gap-2">
                  <span>Welcome, {profile?.username || user.username}!</span>
                  <span className="px-2 py-0.5 text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full font-semibold">
                    Manager Profile
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <span>Email: {user.email}</span>
                  <span>•</span>
                  <span className="font-mono">ID: {user.id}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => refetchProfile()}
              disabled={isProfileLoading}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl transition text-xs flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isProfileLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Profile</span>
            </button>
          </div>
        </div>

        {/* Section Heading: Player Cards Collection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-extrabold text-slate-100">Player Cards Collection</h2>
            </div>
            <span className="text-xs text-slate-400">
              Backend RLS Protected Ownership Query
            </span>
          </div>

          {/* Collection Component */}
          <PlayerCollection token={token} />
        </div>
      </main>

      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        Football Card Strategy Game — FASE 3 Player Cards & Collection Verified
      </footer>
    </div>
  );
}
