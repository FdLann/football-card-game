import React, { useState } from 'react';
import { PlayerCardDTO, PlayerRarity } from '@game/shared-types';
import { Layers, User } from 'lucide-react';

interface PlayerCardProps {
  card: PlayerCardDTO;
  onClick?: (card: PlayerCardDTO) => void;
}

const RARITY_STYLES: Record<
  PlayerRarity,
  {
    bg: string;
    border: string;
    text: string;
    badgeBg: string;
    glow: string;
  }
> = {
  COMMON: {
    bg: 'bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950',
    border: 'border-slate-700',
    text: 'text-slate-200',
    badgeBg: 'bg-slate-700/60 text-slate-300',
    glow: 'hover:shadow-slate-800/50',
  },
  UNCOMMON: {
    bg: 'bg-gradient-to-b from-teal-900 via-slate-900 to-slate-950',
    border: 'border-teal-600/50',
    text: 'text-teal-200',
    badgeBg: 'bg-teal-500/20 text-teal-300',
    glow: 'hover:shadow-teal-900/50',
  },
  RARE: {
    bg: 'bg-gradient-to-b from-blue-900 via-slate-900 to-slate-950',
    border: 'border-blue-500/60',
    text: 'text-blue-200',
    badgeBg: 'bg-blue-500/20 text-blue-300',
    glow: 'hover:shadow-blue-900/60',
  },
  EPIC: {
    bg: 'bg-gradient-to-b from-purple-900 via-slate-900 to-slate-950',
    border: 'border-purple-500/70',
    text: 'text-purple-200',
    badgeBg: 'bg-purple-500/20 text-purple-300',
    glow: 'hover:shadow-purple-900/70',
  },
  LEGENDARY: {
    bg: 'bg-gradient-to-b from-amber-800 via-yellow-950 to-slate-950',
    border: 'border-amber-400/80',
    text: 'text-amber-200',
    badgeBg: 'bg-amber-500/20 text-amber-300',
    glow: 'hover:shadow-amber-600/40',
  },
  MYTHIC: {
    bg: 'bg-gradient-to-b from-rose-900 via-pink-950 to-slate-950',
    border: 'border-rose-400/90',
    text: 'text-rose-200',
    badgeBg: 'bg-rose-500/20 text-rose-300',
    glow: 'hover:shadow-rose-600/50',
  },
};

export function PlayerCard({ card, onClick }: PlayerCardProps) {
  const [imgErrorStage, setImgErrorStage] = useState<number>(0);
  const style = RARITY_STYLES[card.rarity] || RARITY_STYLES.COMMON;

  // Image Fallback Strategy:
  // Stage 0: card.faceUrl || /players/photos/{externalId}.png
  // Stage 1: /players/photos/default.png
  // Stage 2: Fallback User Icon
  const getImageSrc = () => {
    if (imgErrorStage === 1) return '/players/photos/default.png';
    if (card.faceUrl) return card.faceUrl;
    const extId = (card as any).externalId;
    if (extId) return `/players/photos/${extId}.png`;
    return `/players/photos/default.png`;
  };

  return (
    <div
      onClick={() => onClick && onClick(card)}
      className={`relative w-full max-w-[240px] aspect-[2/3] ${style.bg} border-2 ${style.border} rounded-2xl p-4 shadow-xl cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${style.glow} flex flex-col justify-between group overflow-hidden select-none`}
    >
      {/* Rarity Ambient Glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition" />

      {/* Top Header: OVR, Position, & Badges */}
      <div className="flex items-start justify-between z-10">
        <div>
          <div className="text-3xl font-black tracking-tighter text-slate-100 leading-none">
            {card.ovr}
          </div>
          <div className="text-xs font-extrabold uppercase tracking-widest text-emerald-400 mt-0.5">
            {card.position}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide border border-white/10 ${style.badgeBg}`}>
            {card.rarity}
          </span>
          <span className="text-[10px] font-semibold text-slate-300 bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-800">
            Lv. {card.level}
          </span>
        </div>
      </div>

      {/* Center Image / Face Placeholder */}
      <div className="my-2 relative flex items-center justify-center h-28 z-10">
        {imgErrorStage < 2 ? (
          <img
            src={getImageSrc()}
            alt={card.name}
            className="h-full object-contain drop-shadow-md group-hover:scale-105 transition duration-300"
            onError={() => setImgErrorStage((prev) => prev + 1)}
          />
        ) : (
          <div className="w-20 h-20 bg-slate-950/60 border border-slate-800 rounded-full flex items-center justify-center text-slate-500 shadow-inner group-hover:scale-105 transition">
            <User className="w-10 h-10" />
          </div>
        )}

        {/* Duplicate Badge */}
        {card.isDuplicate && (
          <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full shadow-lg border border-amber-300 flex items-center gap-1">
            <Layers className="w-3 h-3" />
            <span>{card.duplicateCount}x</span>
          </div>
        )}
      </div>

      {/* Player Name & Info */}
      <div className="text-center z-10 border-t border-white/10 pt-2">
        <h3 className="font-extrabold text-sm text-slate-100 truncate group-hover:text-emerald-300 transition">
          {card.name}
        </h3>
        <p className="text-[10px] text-slate-400 truncate mt-0.5">
          {card.club} • {card.nation}
        </p>
      </div>

      {/* Bottom 6 Core Stats Grid */}
      <div className="grid grid-cols-6 gap-0.5 text-center text-[10px] bg-slate-950/75 border border-white/10 rounded-xl p-1.5 z-10 mt-2 font-mono">
        <div>
          <div className="text-slate-400 text-[8px] font-sans">PAC</div>
          <div className="font-bold text-slate-200">{card.pace}</div>
        </div>
        <div>
          <div className="text-slate-400 text-[8px] font-sans">SHO</div>
          <div className="font-bold text-slate-200">{card.shooting}</div>
        </div>
        <div>
          <div className="text-slate-400 text-[8px] font-sans">PAS</div>
          <div className="font-bold text-slate-200">{card.passing}</div>
        </div>
        <div>
          <div className="text-slate-400 text-[8px] font-sans">DRI</div>
          <div className="font-bold text-slate-200">{card.dribbling}</div>
        </div>
        <div>
          <div className="text-slate-400 text-[8px] font-sans">DEF</div>
          <div className="font-bold text-slate-200">{card.defense}</div>
        </div>
        <div>
          <div className="text-slate-400 text-[8px] font-sans">PHY</div>
          <div className="font-bold text-slate-200">{card.physical}</div>
        </div>
      </div>
    </div>
  );
}
