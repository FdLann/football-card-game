import React, { useState } from 'react';
import { ManagerMasterDTO, TacticalStyle } from '@game/shared-types';
import { UserCheck, Globe, TrendingUp, TrendingDown } from 'lucide-react';

import { TACTICAL_STYLE_MODIFIERS } from '@game/game-config';

interface ManagerCardProps {
  manager: ManagerMasterDTO;
  isSelected?: boolean;
  onSelect?: () => void;
  onViewDetail?: () => void;
}

const TACTICAL_STYLE_COLORS: Record<TacticalStyle, { bg: string; border: string; text: string }> = {
  POSSESSION: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' },
  COUNTER_ATTACK: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' },
  DEFENSIVE: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400' },
  BALANCED: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-400' },
};

export function ManagerCard({ manager, isSelected, onSelect, onViewDetail }: ManagerCardProps) {
  const [imageError, setImageError] = useState(false);
  const styleTheme = TACTICAL_STYLE_COLORS[manager.tacticalStyle] || TACTICAL_STYLE_COLORS.BALANCED;
  const bonuses = manager.bonuses || TACTICAL_STYLE_MODIFIERS[manager.tacticalStyle]?.bonuses || [];
  const penalties = manager.penalties || TACTICAL_STYLE_MODIFIERS[manager.tacticalStyle]?.penalties || [];

  return (
    <div
      onClick={onSelect || onViewDetail}
      className={`relative bg-slate-900 border rounded-2xl p-4 shadow-xl flex flex-col justify-between transition cursor-pointer group hover:scale-[1.02] ${
        isSelected
          ? 'border-emerald-400 shadow-emerald-950/50 ring-2 ring-emerald-500/30'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Header Badge: Tactical Style & Selection Status */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide border ${styleTheme.bg} ${styleTheme.border} ${styleTheme.text}`}>
          {manager.tacticalStyle}
        </span>
        {isSelected && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
            <UserCheck className="w-3 h-3" />
            <span>Active Manager</span>
          </span>
        )}
      </div>

      {/* Main Manager Portrait & Profile */}
      <div className="py-4 flex items-center gap-3">
        <div className="w-14 h-14 bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-700 rounded-2xl flex items-center justify-center text-slate-200 text-xl font-black shadow-inner overflow-hidden shrink-0">
          {manager.avatarUrl && !imageError ? (
            <img
              src={manager.avatarUrl}
              alt={manager.name}
              className="w-full h-full object-cover object-top"
              onError={() => setImageError(true)}
            />
          ) : (
            <span className="font-sports font-bold text-amber-400 text-sm">
              {manager.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-extrabold text-slate-100 truncate group-hover:text-emerald-400 transition">
            {manager.name}
          </h3>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-slate-500" />
              <span>{manager.nation}</span>
            </span>
            <span>•</span>
            <span className="truncate">{manager.league}</span>
          </div>
        </div>
      </div>

      {/* Stat Modifiers: Bonuses & Penalties Summary */}
      <div className="space-y-1.5 border-t border-slate-800/80 pt-2.5 text-[11px] font-mono">
        {bonuses.slice(0, 2).map((b, i) => (
          <div key={i} className="flex items-center justify-between text-emerald-400 bg-emerald-950/30 px-2.5 py-1 rounded-lg border border-emerald-500/10">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
              <span>{b.description || `+${b.value} ${b.stat.toUpperCase()}`}</span>
            </span>
          </div>
        ))}
        {penalties.slice(0, 1).map((p, i) => (
          <div key={i} className="flex items-center justify-between text-red-400 bg-red-950/30 px-2.5 py-1 rounded-lg border border-red-500/10">
            <span className="flex items-center gap-1.5">
              <TrendingDown className="w-3 h-3 text-red-400" />
              <span>{p.description || `${p.value} ${p.stat.toUpperCase()}`}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
