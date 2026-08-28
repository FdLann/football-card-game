import React from 'react';
import { FormationDefinition, PlayerCardDTO } from '@game/shared-types';
import { Plus, AlertTriangle, X } from 'lucide-react';

interface TacticalPitchProps {
  formation: FormationDefinition;
  assignments: Map<string, PlayerCardDTO>; // map of positionCode -> PlayerCardDTO
  onSlotClick: (positionCode: string) => void;
  onRemoveSlot?: (positionCode: string) => void;
}

export function TacticalPitch({ formation, assignments, onSlotClick, onRemoveSlot }: TacticalPitchProps) {
  return (
    <div className="pitch-container relative w-full aspect-[4/3] max-w-2xl mx-auto rounded-2xl border border-emerald-500/20 p-4 shadow-2xl overflow-hidden select-none">
      <div className="pitch-grass-stripes absolute inset-0 pointer-events-none" />

      {/* Field Line Markings */}
      <div className="absolute inset-3 border pitch-line rounded-lg pointer-events-none" />
      {/* Center Line */}
      <div className="absolute top-1/2 left-3 right-3 border-t pitch-line pointer-events-none" />
      {/* Center Circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 border pitch-line rounded-full pointer-events-none" />
      {/* Penalty Area Bottom */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-48 h-20 border border-b-0 pitch-line rounded-t-lg pointer-events-none" />
      {/* Penalty Area Top */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-48 h-20 border border-t-0 pitch-line rounded-b-lg pointer-events-none" />

      {/* Starting XI 11 Position Nodes */}
      {(formation?.startingXI || []).map((slot) => {
        const card = assignments.get(slot.code);
        const isOutOfPosition =
          card &&
          card.position.toUpperCase() !== slot.code &&
          !slot.code.includes(card.position.toUpperCase());

        return (
          <div
            key={slot.code}
            onClick={() => onSlotClick(slot.code)}
            style={{
              left: `${slot.x}%`,
              bottom: `${slot.y}%`,
            }}
            className="absolute -translate-x-1/2 translate-y-1/2 flex flex-col items-center cursor-pointer group z-10"
          >
            {/* Slot Circle Node */}
            <div
              className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center border transition-all duration-200 shadow-lg relative ${
                card
                  ? 'hud-panel-active border-emerald-400/60 group-hover:scale-105'
                  : 'hud-panel border-dashed border-slate-700 hover:border-emerald-400/60 group-hover:scale-105'
              }`}
            >
              {card ? (
                <>
                  <span className="text-xs font-mono-num font-bold text-amber-400 leading-none">{card.ovr}</span>
                  <span className="text-[8px] font-mono font-bold text-emerald-400 uppercase mt-0.5">{slot.code}</span>

                  {/* Remove / Unassign Button on Pitch Node */}
                  {onRemoveSlot && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveSlot(slot.code);
                      }}
                      className="absolute -top-1.5 -left-1.5 p-0.5 bg-red-950/90 border border-red-800 text-red-400 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-800 hover:text-white transition shadow"
                      title={`Remove ${card.name} from ${slot.code}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                  <span className="text-[7px] font-mono font-bold text-slate-400 uppercase">{slot.code}</span>
                </>
              )}

              {/* Out of Position Warning Badge */}
              {isOutOfPosition && (
                <div
                  className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 rounded-full p-0.5 shadow-md"
                  title={`Position Mismatch: Player is ${card.position}, assigned to ${slot.code}`}
                >
                  <AlertTriangle className="w-3 h-3" />
                </div>
              )}
            </div>

            {/* Label Box */}
            <div className="mt-1 px-2 py-0.5 hud-panel rounded text-center max-w-[84px] truncate shadow-sm">
              <div className="text-[9px] font-sports font-bold text-slate-200 uppercase truncate">
                {card ? card.name.split(' ').pop() : slot.label}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
