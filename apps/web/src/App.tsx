import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchHealth } from './api';
import { Activity, Database, Server, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export function App() {
  const { data, error, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    refetchInterval: 10000,
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Monorepo Smoke Test</h1>
              <p className="text-xs text-slate-400">FASE 0.5 Skeleton Verification</p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700 disabled:opacity-50"
            title="Refresh Status"
          >
            <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-8 text-slate-400 gap-3">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span>Connecting to Backend Server...</span>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-950/50 border border-red-800/50 rounded-lg text-red-300 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm">Connection Error</h3>
              <p className="text-xs text-red-400/90 mt-1">{(error as Error).message}</p>
              <p className="text-xs text-slate-400 mt-2">
                Ensure <code className="bg-slate-950 px-1 py-0.5 rounded text-slate-300">apps/server</code> is running on port 4000.
              </p>
            </div>
          </div>
        ) : data ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
                  <Server className="w-4 h-4" />
                  <span>Backend Status</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold text-sm capitalize">{data.status}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">{data.service}</p>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-medium mb-1">
                  <Database className="w-4 h-4" />
                  <span>Supabase Postgres</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  {data.database.connected ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                  )}
                  <span className="font-semibold text-sm">
                    {data.database.connected ? 'Connected' : 'Offline'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate" title={data.database.message}>
                  {data.database.message}
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-400 flex justify-between items-center">
              <span>Timestamp:</span>
              <span className="text-slate-200">{new Date(data.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        ) : null}

        <div className="border-t border-slate-800 pt-4 text-center text-xs text-slate-500">
          Football Card Strategy Game — Monorepo Skeleton v0.5.0
        </div>
      </div>
    </div>
  );
}
