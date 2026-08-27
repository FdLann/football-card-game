import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchUserManagers, fetchMasterManagers, buyManagerApi } from '../api';
import { ManagerCard } from './ManagerCard';
import { ManagerDetailModal } from './ManagerDetailModal';
import { UserManagerDTO, ManagerMasterDTO } from '@game/shared-types';
import { Shield, RefreshCw, ShoppingCart, CheckCircle2, AlertCircle, Coins, Gem, Search, UserCheck } from 'lucide-react';

interface ManagerCollectionProps {
  token: string;
}

export function ManagerCollection({ token }: ManagerCollectionProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'MY_MANAGERS' | 'SHOP'>('MY_MANAGERS');
  const [selectedStyle, setSelectedStyle] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [detailManager, setDetailManager] = useState<ManagerMasterDTO | null>(null);
  const [shopMsg, setShopMsg] = useState<string | null>(null);
  const [shopError, setShopError] = useState<string | null>(null);

  // Fetch Owned Managers
  const { data: myData, isLoading: isMyLoading, refetch: refetchMy } = useQuery({
    queryKey: ['my-managers', token],
    queryFn: () => fetchUserManagers(token),
  });

  // Fetch Master Catalog (70 Managers)
  const { data: catalogData, isLoading: isCatalogLoading } = useQuery({
    queryKey: ['master-managers', token],
    queryFn: () => fetchMasterManagers(token),
  });

  const userManagersList: UserManagerDTO[] = myData?.userManagers || [];
  const masterManagersList: ManagerMasterDTO[] = (catalogData as any)?.managers || (catalogData as any)?.masterManagers || [];

  const ownedMasterIds = useMemo(() => {
    return new Set(userManagersList.map((m) => m.masterManagerId || m.master?.id));
  }, [userManagersList]);

  const buyMutation = useMutation({
    mutationFn: async ({ masterId, currency }: { masterId: string; currency: 'COIN' | 'GEM' }) => {
      setShopError(null);
      setShopMsg(null);
      return buyManagerApi(token, masterId, currency);
    },
    onSuccess: (data) => {
      setShopMsg(data.message || 'Head Coach hired successfully!');
      queryClient.invalidateQueries({ queryKey: ['my-managers'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (err: any) => {
      setShopError(err.message || 'Failed to hire Head Coach');
    },
  });

  const filteredOwned = userManagersList.filter((m: UserManagerDTO) => {
    const matchStyle = selectedStyle === 'ALL' || m.master.tacticalStyle === selectedStyle;
    const matchSearch = !searchTerm || m.master.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStyle && matchSearch;
  });

  const filteredCatalog = masterManagersList.filter((m: ManagerMasterDTO) => {
    const matchStyle = selectedStyle === 'ALL' || m.tacticalStyle === selectedStyle;
    const matchSearch = !searchTerm || m.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStyle && matchSearch;
  });

  if (isMyLoading || isCatalogLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400 space-y-3">
        <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
        <span className="text-xs font-semibold">Loading Head Coach Catalog & Collection...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Toggle */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span>Head Coach Management</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {activeTab === 'MY_MANAGERS'
              ? `Owned Head Coaches (${userManagersList.length} Hired)`
              : `Signing Market (${masterManagersList.length} Master Coaches Available)`}
          </p>
        </div>

        {/* Tab Toggle Buttons */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('MY_MANAGERS')}
            className={`px-4 py-1.5 font-sports font-bold text-xs rounded-lg transition uppercase tracking-wider ${
              activeTab === 'MY_MANAGERS' ? 'bg-emerald-600 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            My Squad Coaches ({userManagersList.length})
          </button>
          <button
            onClick={() => setActiveTab('SHOP')}
            className={`px-4 py-1.5 font-sports font-bold text-xs rounded-lg transition uppercase tracking-wider ${
              activeTab === 'SHOP' ? 'bg-emerald-600 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Signing Market ({masterManagersList.length})
          </button>
        </div>
      </div>

      {shopMsg && (
        <div className="p-3.5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{shopMsg}</span>
        </div>
      )}

      {shopError && (
        <div className="p-3.5 bg-red-950/60 border border-red-800/60 rounded-xl text-red-300 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span>{shopError}</span>
        </div>
      )}

      {/* Filter Controls Bar */}
      <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search coach name..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          {/* Tactical Style Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'POSSESSION', 'COUNTER_ATTACK', 'DEFENSIVE', 'BALANCED'].map((style) => (
              <button
                key={style}
                onClick={() => setSelectedStyle(style)}
                className={`px-3 py-1 rounded-xl text-xs font-sports font-bold uppercase transition ${
                  selectedStyle === style
                    ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 shadow-sm'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab 1: My Squad Coaches */}
      {activeTab === 'MY_MANAGERS' ? (
        filteredOwned.length === 0 ? (
          <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
            <p className="text-sm text-slate-400 font-medium">No coaches found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOwned.map((m: UserManagerDTO) => (
              <ManagerCard
                key={m.id}
                manager={m.master}
                onViewDetail={() => setDetailManager(m.master)}
              />
            ))}
          </div>
        )
      ) : (
        /* Tab 2: Signing Market (Shop) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCatalog.map((m: ManagerMasterDTO) => {
            const isOwned = ownedMasterIds.has(m.id);
            const isLegend = m.league === 'Icon Legends';
            const coinPrice = isLegend ? 15000 : 5000;

            return (
              <div key={m.id} className="hud-panel rounded-2xl p-4 space-y-3 border border-slate-800 flex flex-col justify-between">
                <ManagerCard
                  manager={m}
                  onViewDetail={() => setDetailManager(m)}
                />

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  {isOwned ? (
                    <span className="w-full py-2 bg-slate-950 text-emerald-400 font-sports font-bold text-xs rounded-xl text-center border border-slate-800 flex items-center justify-center gap-1.5 uppercase">
                      <UserCheck className="w-4 h-4" />
                      <span>Hired in Squad</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => buyMutation.mutate({ masterId: m.id, currency: 'COIN' })}
                      disabled={buyMutation.isPending}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-1.5 uppercase tracking-wider disabled:opacity-40"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Sign Coach ({coinPrice.toLocaleString()} Coins)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {detailManager && (
        <ManagerDetailModal
          manager={detailManager}
          onClose={() => setDetailManager(null)}
        />
      )}
    </div>
  );
}
