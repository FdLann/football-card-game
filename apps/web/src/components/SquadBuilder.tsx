import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchActiveSquad,
  fetchUserCards,
  fetchUserManagers,
  saveSquadApi,
  assignSquadManager,
} from '../api';
import { TacticalPitch } from './TacticalPitch';
import { ManagerCard } from './ManagerCard';
import {
  FORMATION_DEFINITIONS,
  validateSquadServerSide,
} from '@game/game-config';
import { calculateSquadChemistry } from '@game/match-engine';
import {
  PlayerCardDTO,
  SquadSlotAssignment,
  FormationDefinition,
  UserManagerDTO,
} from '@game/shared-types';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  Plus,
  X,
  Users,
  Zap,
  Info,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';

interface SquadBuilderProps {
  token: string;
}

export function SquadBuilder({ token }: SquadBuilderProps) {
  const queryClient = useQueryClient();

  const [squadName, setSquadName] = useState('My Dream XI');
  const [formationId, setFormationId] = useState('4-3-3');
  const [selectedManagerId, setSelectedManagerId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Map<string, string>>(new Map()); // positionCode -> userCardId
  const [bench, setBench] = useState<Array<string | null>>([null, null, null, null, null, null, null]);
  const [activeSelectingSlot, setActiveSelectingSlot] = useState<string | null>(null);
  const [isSelectingManager, setIsSelectingManager] = useState(false);
  const [showChemistryBreakdown, setShowChemistryBreakdown] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Fetch User Cards Collection
  const { data: cardsData } = useQuery({
    queryKey: ['my-cards', token],
    queryFn: () => fetchUserCards(token),
  });

  const userCards = cardsData?.cards || [];
  const userCardsMap = useMemo(() => {
    const map = new Map<string, PlayerCardDTO>();
    for (const c of userCards) {
      map.set(c.instanceId, c);
    }
    return map;
  }, [userCards]);

  // Fetch User Owned Managers
  const { data: userManagers } = useQuery({
    queryKey: ['my-managers', token],
    queryFn: () => fetchUserManagers(token),
  });

  const userManagersList: UserManagerDTO[] = userManagers?.userManagers || [];
  const currentManager = useMemo(() => {
    if (!selectedManagerId) return userManagersList[0] || null;
    return userManagersList.find((m: UserManagerDTO) => m.id === selectedManagerId) || userManagersList[0] || null;
  }, [selectedManagerId, userManagersList]);

  // Fetch Active Squad
  const { data: squadData } = useQuery({
    queryKey: ['active-squad', token],
    queryFn: () => fetchActiveSquad(token),
  });

  useEffect(() => {
    if (squadData) {
      setSquadName(squadData.squad.name || 'My Dream XI');
      setFormationId(squadData.squad.formationId || '4-3-3');
      if (squadData.squad.userManagerId) {
        setSelectedManagerId(squadData.squad.userManagerId);
      }

      const map = new Map<string, string>();
      const benchArr: Array<string | null> = [null, null, null, null, null, null, null];

      for (const pos of squadData.positions) {
        if (pos.positionCode.startsWith('BENCH_')) {
          const idx = parseInt(pos.positionCode.replace('BENCH_', ''), 10);
          if (idx >= 0 && idx < 7) {
            benchArr[idx] = pos.userCardId;
          }
        } else {
          map.set(pos.positionCode, pos.userCardId);
        }
      }

      setAssignments(map);
      setBench(benchArr);
    }
  }, [squadData]);

  const currentFormation: FormationDefinition =
    FORMATION_DEFINITIONS[formationId] || FORMATION_DEFINITIONS['4-3-3'];

  // Map of positionCode -> PlayerCardDTO for pitch rendering
  const pitchCardAssignments = useMemo(() => {
    const map = new Map<string, PlayerCardDTO>();
    assignments.forEach((cardId, posCode) => {
      const card = userCardsMap.get(cardId);
      if (card) {
        map.set(posCode, card);
      }
    });
    return map;
  }, [assignments, userCardsMap]);

  // Transform state to SquadSlotAssignment[]
  const currentSlotAssignments = useMemo(() => {
    const list: SquadSlotAssignment[] = [];
    let idx = 0;

    assignments.forEach((cardId, posCode) => {
      list.push({
        userCardId: cardId,
        positionCode: posCode,
        slotIndex: idx++,
      });
    });

    bench.forEach((cardId, i) => {
      if (cardId) {
        list.push({
          userCardId: cardId,
          positionCode: `BENCH_${i}`,
          slotIndex: idx++,
        });
      }
    });

    return list;
  }, [assignments, bench]);

  // Real-time Client Squad Validation
  const validation = useMemo(() => {
    return validateSquadServerSide(formationId, currentSlotAssignments, userCardsMap);
  }, [formationId, currentSlotAssignments, userCardsMap]);

  // Real-time Configuration-Driven Chemistry Engine Calculation with Manager
  const chemistryResult = useMemo(() => {
    const startingXIArray: Array<{ positionCode: string; card: PlayerCardDTO }> = [];
    assignments.forEach((cardId, posCode) => {
      const card = userCardsMap.get(cardId);
      if (card) {
        startingXIArray.push({ positionCode: posCode, card });
      }
    });

    const mgrInput =
      currentManager && currentManager.master
        ? {
            name: currentManager.master.name,
            tacticalStyle: currentManager.master.tacticalStyle,
            league: currentManager.master.league,
            nation: currentManager.master.nation,
          }
        : undefined;

    return calculateSquadChemistry({
      formationId,
      startingXI: startingXIArray,
      manager: mgrInput,
    });
  }, [formationId, assignments, userCardsMap, currentManager]);

  // Save Squad Mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      setSaveError(null);
      setSaveSuccessMsg(null);
      if (currentManager) {
        await assignSquadManager(token, { userManagerId: currentManager.id });
      }
      return saveSquadApi(token, {
        name: squadName,
        formationId,
        userManagerId: currentManager?.id || null,
        positions: currentSlotAssignments,
      });
    },
    onSuccess: () => {
      setSaveSuccessMsg('Squad & Manager successfully saved & validated on server!');
      queryClient.invalidateQueries({ queryKey: ['active-squad'] });
    },
    onError: (err: any) => {
      setSaveError(err.message || 'Failed to save squad');
    },
  });

  const handleAssignPlayer = (cardId: string) => {
    if (!activeSelectingSlot) return;

    if (activeSelectingSlot.startsWith('BENCH_')) {
      const idx = parseInt(activeSelectingSlot.replace('BENCH_', ''), 10);
      const updatedBench = [...bench];
      updatedBench[idx] = cardId;
      setBench(updatedBench);
    } else {
      const updated = new Map(assignments);
      updated.set(activeSelectingSlot, cardId);
      setAssignments(updated);
    }

    setActiveSelectingSlot(null);
  };

  const handleRemovePlayer = (positionCode: string) => {
    if (positionCode.startsWith('BENCH_')) {
      const idx = parseInt(positionCode.replace('BENCH_', ''), 10);
      const updatedBench = [...bench];
      updatedBench[idx] = null;
      setBench(updatedBench);
    } else {
      const updated = new Map(assignments);
      updated.delete(positionCode);
      setAssignments(updated);
    }
  };

  const placedCardIds = useMemo(() => {
    const set = new Set<string>();
    assignments.forEach((id) => set.add(id));
    bench.forEach((id) => id && set.add(id));
    return set;
  }, [assignments, bench]);

  // Currently assigned card in activeSelectingSlot
  const activeSlotAssignedCard = useMemo(() => {
    if (!activeSelectingSlot) return null;
    if (activeSelectingSlot.startsWith('BENCH_')) {
      const idx = parseInt(activeSelectingSlot.replace('BENCH_', ''), 10);
      const cardId = bench[idx];
      return cardId ? userCardsMap.get(cardId) : null;
    }
    const cardId = assignments.get(activeSelectingSlot);
    return cardId ? userCardsMap.get(cardId) : null;
  }, [activeSelectingSlot, assignments, bench, userCardsMap]);

  return (
    <div className="space-y-4">
      {/* Header Bar: Squad Name, Formation, Manager Slot, Chemistry & Save */}
      <div className="hud-panel rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Squad Name Input */}
            <input
              type="text"
              value={squadName}
              onChange={(e) => setSquadName(e.target.value)}
              placeholder="Squad Name..."
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-sports font-bold text-slate-100 uppercase tracking-wider focus:outline-none focus:border-emerald-500/60"
            />

            {/* Formation Selector Dropdown */}
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-mono">
              <span className="text-slate-400">FORMATION:</span>
              <select
                value={formationId}
                onChange={(e) => setFormationId(e.target.value)}
                className="bg-transparent text-emerald-400 font-bold focus:outline-none cursor-pointer"
              >
                {Object.keys(FORMATION_DEFINITIONS).map((id) => (
                  <option key={id} value={id} className="bg-slate-900 text-slate-100 font-bold">
                    {id} ({FORMATION_DEFINITIONS[id].name})
                  </option>
                ))}
              </select>
            </div>

            {/* Head Coach Manager Slot */}
            <div
              onClick={() => setIsSelectingManager(true)}
              className="flex items-center gap-2 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 px-3 py-1.5 rounded-xl text-xs cursor-pointer transition"
              title="Click to change Head Coach"
            >
              <div className="w-6 h-6 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-center font-sports font-bold text-emerald-400 text-xs">
                {currentManager ? currentManager.master.name.charAt(0) : 'M'}
              </div>
              <div>
                <div className="text-[9px] font-mono text-slate-400 uppercase">Head Coach</div>
                <div className="font-sports font-bold text-slate-200 text-xs">
                  {currentManager ? currentManager.master.name : 'Select Manager'}
                </div>
              </div>
            </div>
          </div>

          {/* Chemistry Score & Validation & Save Button */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Chemistry Badge */}
            <button
              onClick={() => setShowChemistryBreakdown(!showChemistryBreakdown)}
              className="px-3 py-1.5 bg-cyan-950/60 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-xs font-mono font-bold rounded-xl flex items-center gap-2 transition"
              title="Click to view Chemistry Factor Breakdown"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>CHEM: {chemistryResult.totalChemistry} / 100</span>
              {showChemistryBreakdown ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Validation Badge */}
            <div className="flex items-center gap-2">
              {validation.isValid ? (
                <span className="px-3 py-1.5 bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold rounded-xl flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>VALID</span>
                </span>
              ) : (
                <span className="px-3 py-1.5 bg-red-950/60 border border-red-500/30 text-red-400 text-xs font-mono font-bold rounded-xl flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>INCOMPLETE</span>
                </span>
              )}
            </div>

            <button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !validation.isValid}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition shadow flex items-center gap-1.5 disabled:opacity-50 uppercase tracking-wider"
            >
              {saveMutation.isPending ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Squad</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Chemistry Factors Breakdown Dropdown */}
        {showChemistryBreakdown && (
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="font-bold text-cyan-400 flex items-center gap-1.5 text-xs">
                <Info className="w-3.5 h-3.5" />
                <span>Chemistry Breakdown ({chemistryResult.totalChemistry}/100)</span>
              </span>
              <span className="text-[10px] text-slate-500">
                Raw: {chemistryResult.rawScore} / {chemistryResult.maxScore}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-[10px]">
              <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-slate-500 text-[9px]">Position</div>
                <div className="font-bold text-slate-200">{chemistryResult.summary.positionScore} pts</div>
              </div>
              <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-slate-500 text-[9px]">Formation</div>
                <div className="font-bold text-slate-200">{chemistryResult.summary.formationScore} pts</div>
              </div>
              <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-slate-500 text-[9px]">Playstyle</div>
                <div className="font-bold text-slate-200">{chemistryResult.summary.playstyleScore} pts</div>
              </div>
              <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-slate-500 text-[9px]">Manager</div>
                <div className="font-bold text-slate-200">{chemistryResult.summary.managerScore} pts</div>
              </div>
              <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-slate-500 text-[9px]">Compatibility</div>
                <div className="font-bold text-slate-200">{chemistryResult.summary.compatibilityScore} pts</div>
              </div>
            </div>
          </div>
        )}

        {/* Validation Errors & Warnings Display */}
        {validation.errors.length > 0 && (
          <div className="p-2.5 bg-red-950/40 border border-red-800/40 rounded-xl text-red-300 text-xs font-mono space-y-1">
            {validation.errors.map((err, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        {saveSuccessMsg && (
          <div className="p-2.5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {saveError && (
          <div className="p-2.5 bg-red-950/60 border border-red-800/60 rounded-xl text-red-300 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span>{saveError}</span>
          </div>
        )}
      </div>

      {/* Main Pitch Layout with Clear/Remove Option */}
      <TacticalPitch
        formation={currentFormation}
        assignments={pitchCardAssignments}
        onSlotClick={(posCode) => setActiveSelectingSlot(posCode)}
        onRemoveSlot={handleRemovePlayer}
      />

      {/* Bench Drawer (7 Slots) */}
      <div className="hud-panel rounded-2xl p-4 space-y-2 shadow-xl">
        <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
          <span className="font-sports font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Substitutes Bench (7 Slots)</span>
          </span>
          <span className="text-slate-500 font-mono text-[10px]">
            {bench.filter((b) => b !== null).length} / 7 Assigned
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {bench.map((cardId, i) => {
            const card = cardId ? userCardsMap.get(cardId) : null;
            const posCode = `BENCH_${i}`;

            return (
              <div
                key={posCode}
                onClick={() => setActiveSelectingSlot(posCode)}
                className={`relative aspect-[3/4] rounded-xl border flex flex-col items-center justify-center p-1.5 cursor-pointer transition ${
                  card
                    ? 'bg-slate-950 border-slate-700 hover:border-emerald-400'
                    : 'bg-slate-950/50 border-dashed border-slate-800 hover:border-slate-600'
                }`}
              >
                {card ? (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemovePlayer(posCode);
                      }}
                      className="absolute -top-1 -right-1 p-0.5 bg-red-950 border border-red-800 text-red-400 rounded-full hover:bg-red-800 hover:text-white"
                      title={`Remove ${card.name} from Slot ${i + 1}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                    <span className="text-xs font-mono-num font-bold text-amber-400">{card.ovr}</span>
                    <span className="text-[9px] font-sports font-bold text-slate-200 truncate w-full text-center mt-0.5">
                      {card.name.split(' ').pop()}
                    </span>
                    <span className="text-[7px] font-mono text-emerald-400 uppercase">{card.position}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 text-slate-600 mb-0.5" />
                    <span className="text-[8px] text-slate-500 font-mono">Slot {i + 1}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Manager Selection Modal */}
      {isSelectingManager && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="hud-panel rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <h3 className="font-sports font-bold text-slate-100 text-sm uppercase">Select Head Coach</h3>
                <p className="text-[11px] font-mono text-slate-400">Choose an owned Head Coach to boost tactical style</p>
              </div>
              <button
                onClick={() => setIsSelectingManager(false)}
                className="p-1 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {userManagersList.map((m: UserManagerDTO) => (
                <ManagerCard
                  key={m.id}
                  manager={m.master}
                  isSelected={currentManager?.id === m.id}
                  onSelect={() => {
                    setSelectedManagerId(m.id);
                    setIsSelectingManager(false);
                  }}
                />
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsSelectingManager(false)}
                className="w-full py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 font-sports font-bold text-xs rounded-xl transition uppercase tracking-wider"
              >
                Cancel / Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Player Selection Modal with Explicit Remove & Cancel Actions */}
      {activeSelectingSlot && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="hud-panel rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <h3 className="font-sports font-bold text-slate-100 text-sm uppercase flex items-center gap-2">
                  <span>Slot Position: {activeSelectingSlot}</span>
                  {activeSlotAssignedCard && (
                    <span className="text-[10px] font-mono text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {activeSlotAssignedCard.name} ({activeSlotAssignedCard.ovr})
                    </span>
                  )}
                </h3>
                <p className="text-[11px] font-mono text-slate-400">Select an owned player or clear current slot</p>
              </div>
              <button
                onClick={() => setActiveSelectingSlot(null)}
                className="p-1 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clear Player Action (if slot is currently filled) */}
            {activeSlotAssignedCard && (
              <button
                type="button"
                onClick={() => {
                  handleRemovePlayer(activeSelectingSlot);
                  setActiveSelectingSlot(null);
                }}
                className="w-full py-2 bg-red-950/60 hover:bg-red-900/80 border border-red-800/60 text-red-300 font-sports font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 uppercase tracking-wider"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove {activeSlotAssignedCard.name} (Clear Slot)</span>
              </button>
            )}

            {/* Owned Player List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {userCards.length === 0 ? (
                <p className="text-xs font-mono text-slate-500 text-center py-8">No owned player cards in collection.</p>
              ) : (
                userCards.map((card: PlayerCardDTO) => {
                  const isAssigned = placedCardIds.has(card.instanceId);
                  const isAssignedToThisSlot = activeSlotAssignedCard?.instanceId === card.instanceId;

                  return (
                    <div
                      key={card.instanceId}
                      onClick={() => !isAssigned && handleAssignPlayer(card.instanceId)}
                      className={`p-2.5 rounded-xl border flex items-center justify-between transition ${
                        isAssignedToThisSlot
                          ? 'bg-emerald-950/40 border-emerald-500/60'
                          : isAssigned
                          ? 'bg-slate-950/40 border-slate-800/60 opacity-40 cursor-not-allowed'
                          : 'bg-slate-950 border-slate-800 hover:border-emerald-500/50 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center font-mono-num font-bold text-amber-400 text-xs">
                          {card.ovr}
                        </div>
                        <div>
                          <div className="font-sports font-bold text-xs text-slate-100 flex items-center gap-2">
                            <span>{card.name}</span>
                            <span className="text-[9px] font-mono text-emerald-400 uppercase">{card.position}</span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {card.club} • Lv. {card.level}
                          </div>
                        </div>
                      </div>

                      {isAssignedToThisSlot ? (
                        <span className="text-[9px] font-mono text-emerald-400 font-bold px-2 py-0.5 bg-emerald-950 rounded border border-emerald-500/40">
                          CURRENT SLOT
                        </span>
                      ) : isAssigned ? (
                        <span className="text-[9px] font-mono text-slate-500 px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
                          OTHER SLOT
                        </span>
                      ) : (
                        <button className="px-3 py-1 bg-emerald-600 text-slate-950 rounded-lg text-xs font-sports font-bold hover:bg-emerald-500 uppercase">
                          Select
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Cancel Button */}
            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setActiveSelectingSlot(null)}
                className="w-full py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 font-sports font-bold text-xs rounded-xl transition uppercase tracking-wider"
              >
                Cancel / Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
