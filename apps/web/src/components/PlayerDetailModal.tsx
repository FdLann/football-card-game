import React from 'react';
import { PlayerCardDTO } from '@game/shared-types';
import { X, Shield, Zap, Activity, Award, Globe, Flag, User, Layers } from 'lucide-react';

interface PlayerDetailModalProps {
  card: PlayerCardDTO | null;
  onClose: () => void;
}

export function PlayerDetailModal({ card, onClose }: PlayerDetailModalProps) {
  if (!card) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-800 rounded-full border border-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Card Header & Avatar */}
        <div className="flex items-center gap-5 border-b border-slate-800 pb-5">
          <div className="w-20 h-20 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
            {card.faceUrl ? (
              <img src={card.faceUrl} alt={card.name} className="h-full object-contain" />
            ) : (
              <User className="w-10 h-10 text-slate-600" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-slate-100">{card.name}</span>
              {card.isDuplicate && (
                <span className="bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  <span>{card.duplicateCount}x Owned</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
              <span className="font-extrabold text-emerald-400">{card.position}</span>
              <span>•</span>
              <span className="font-bold text-amber-400">{card.ovr} OVR</span>
              <span>•</span>
              <span className="uppercase text-purple-300 font-semibold">{card.rarity}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {card.club} • {card.league} • {card.nation}
            </p>
          </div>
        </div>

        {/* Level & XP Progress Bar */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-semibold text-slate-300">Player Card Level</span>
            <span className="font-mono text-emerald-400 font-bold">Level {card.level}</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, (card.xp / 500) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-500 text-right font-mono">
            {card.xp} / 500 XP
          </div>
        </div>

        {/* 6 Core Stats Detailed Grid */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Attributes Breakdown</span>
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400 font-sans">Pace (PAC)</span>
              <span className="font-bold text-slate-100">{card.pace}</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400 font-sans">Shooting (SHO)</span>
              <span className="font-bold text-slate-100">{card.shooting}</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400 font-sans">Passing (PAS)</span>
              <span className="font-bold text-slate-100">{card.passing}</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400 font-sans">Dribbling (DRI)</span>
              <span className="font-bold text-slate-100">{card.dribbling}</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400 font-sans">Defense (DEF)</span>
              <span className="font-bold text-slate-100">{card.defense}</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex justify-between">
              <span className="text-slate-400 font-sans">Physical (PHY)</span>
              <span className="font-bold text-slate-100">{card.physical}</span>
            </div>
          </div>
        </div>

        {/* Additional Properties: Stamina & Playstyle */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3">
            <Zap className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-500 font-medium">Stamina</div>
              <div className="font-bold text-slate-200">{card.stamina} / 100</div>
            </div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3">
            <Award className="w-5 h-5 text-indigo-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-500 font-medium">Playstyle</div>
              <div className="font-bold text-slate-200">{card.playstyle}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
