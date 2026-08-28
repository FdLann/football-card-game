import React from 'react';
import { ManagerMasterDTO } from '@game/shared-types';
import { TACTICAL_STYLE_MODIFIERS } from '@game/game-config';
import { X, Shield, Globe, Award, TrendingUp, TrendingDown, Layers, Zap } from 'lucide-react';

interface ManagerDetailModalProps {
  manager: ManagerMasterDTO;
  onClose: () => void;
  onSelectForSquad?: () => void;
  isSelected?: boolean;
}

export function ManagerDetailModal({ manager, onClose, onSelectForSquad, isSelected }: ManagerDetailModalProps) {
  const styleConfig = TACTICAL_STYLE_MODIFIERS[manager.tacticalStyle];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h2 className="font-black text-slate-100 text-base">Manager Profile</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Manager Main Info */}
        <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-teal-800 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg">
            {manager.name.charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-100">{manager.name}</h3>
            <span className="inline-block px-2.5 py-0.5 mt-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-extrabold text-[10px] rounded-md uppercase">
              {manager.tacticalStyle} TACTICAL STYLE
            </span>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
              <span>{manager.nation}</span>
              <span>•</span>
              <span>{manager.league}</span>
            </div>
          </div>
        </div>

        {/* Tactical Style Preferred Formations */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Preferred Formations</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {styleConfig?.preferredFormations.map((fmt) => (
              <span key={fmt} className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono font-bold text-cyan-300">
                {fmt}
              </span>
            ))}
          </div>
        </div>

        {/* Tactical Stat Bonuses & Penalties */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Tactical Boosts & Penalties</span>
          </span>

          <div className="space-y-2 text-xs font-mono">
            {(manager.bonuses || TACTICAL_STYLE_MODIFIERS[manager.tacticalStyle]?.bonuses || []).map((b, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 bg-emerald-950/40 border border-emerald-800/40 rounded-xl text-emerald-300">
                <span className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>{b.description || `+${b.value} ${b.stat.toUpperCase()}`}</span>
                </span>
                <span className="font-black text-emerald-400">+{b.value}</span>
              </div>
            ))}

            {(manager.penalties || TACTICAL_STYLE_MODIFIERS[manager.tacticalStyle]?.penalties || []).map((p, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 bg-red-950/40 border border-red-800/40 rounded-xl text-red-300">
                <span className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-400" />
                  <span>{p.description || `${p.value} ${p.stat.toUpperCase()}`}</span>
                </span>
                <span className="font-black text-red-400">{p.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        {onSelectForSquad && (
          <button
            onClick={onSelectForSquad}
            className={`w-full py-3 rounded-2xl font-black text-xs transition shadow-lg ${
              isSelected
                ? 'bg-slate-800 text-slate-400 cursor-default'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950'
            }`}
          >
            {isSelected ? 'Currently Assigned to Active Squad' : 'Assign to Active Squad'}
          </button>
        )}
      </div>
    </div>
  );
}
