import { ArrowLeft, Baby, Check, Fish, Home, Sparkles } from 'lucide-react';
import { useState } from 'react';
import {
  PENGUIN_SKINS,
  PenguinSkinId,
  VILLAGE_ITEMS,
  VillageItemId,
  VillageProgress,
} from '../types/game';

interface VillageScreenProps {
  village: VillageProgress;
  onBack: () => void;
  onBuyItem: (id: VillageItemId) => void;
  onBuyOrEquipSkin: (id: PenguinSkinId) => void;
}

export function VillageScreen({
  village,
  onBack,
  onBuyItem,
  onBuyOrEquipSkin,
}: VillageScreenProps) {
  const [tab, setTab] = useState<'buildings' | 'characters'>('buildings');

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-4 inline-flex items-center gap-2 rounded-xl bg-slate-950/85 border border-white/15 text-white hover:bg-slate-900 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="bg-slate-950/85 border border-white/15 rounded-xl px-4 py-2.5">
            <h2 className="font-display text-base sm:text-lg font-bold text-white leading-tight flex items-center gap-2">
              <Home className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>Penguin Village</span>
            </h2>
          </div>
        </div>

        <div className="pointer-events-auto bg-slate-950/85 border border-white/15 rounded-xl px-4 py-2.5 flex items-center gap-4 text-sm">
          <span className="inline-flex items-center gap-1.5 font-mono-tabular font-bold text-sky-300">
            <Fish className="w-4 h-4" aria-hidden="true" />
            <span>{village.fishBank} Fish</span>
          </span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono-tabular text-emerald-300">
            <Baby className="w-4 h-4" aria-hidden="true" />
            <span>{village.totalRescuedAllTime} Flock</span>
          </span>
        </div>
      </div>

      {/* Bottom Dock Keeping Center 3D Village Unobstructed */}
      <div className="pointer-events-auto mx-auto w-full max-w-4xl bg-slate-950/90 border border-white/15 rounded-2xl p-4 sm:p-5 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setTab('buildings')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'buildings'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Igloos &amp; Decor ({village.unlockedItems.length}/{VILLAGE_ITEMS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('characters')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'characters'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Penguin Explorers ({village.unlockedSkins.length}/{PENGUIN_SKINS.length})
            </button>
          </div>

          <div className="text-xs text-slate-300">
            Spend fish from your runs to expand the village
          </div>
        </div>

        {tab === 'buildings' ? (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-52 overflow-y-auto pr-1">
            {VILLAGE_ITEMS.map((item) => {
              const owned = village.unlockedItems.includes(item.id);
              const canAfford = village.fishBank >= item.cost;
              return (
                <div
                  key={item.id}
                  className="bg-slate-900/90 border border-white/10 rounded-xl p-3 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs text-sky-300 font-medium capitalize">
                      {item.category}
                    </div>
                    <div className="font-display text-sm font-bold text-white mt-0.5">
                      {item.name}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-snug">
                      {item.description}
                    </p>
                  </div>

                  {owned ? (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 pt-1">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Built in Village</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyItem(item.id)}
                      className={`h-9 w-full inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        canAfford
                          ? 'bg-orange-500 hover:bg-orange-400 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Fish className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Build · {item.cost}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-52 overflow-y-auto pr-1">
            {PENGUIN_SKINS.map((skin) => {
              const unlocked = village.unlockedSkins.includes(skin.id);
              const equipped = village.equippedSkin === skin.id;
              const canAfford = village.fishBank >= skin.cost;

              return (
                <div
                  key={skin.id}
                  className={`bg-slate-900/90 border rounded-xl p-3 flex flex-col justify-between gap-2 ${
                    equipped ? 'border-sky-400' : 'border-white/10'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {skin.name}
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                        style={{
                          backgroundColor: `#${skin.plumageHex.toString(16).padStart(6, '0')}`,
                        }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-snug">{skin.tagline}</p>
                  </div>

                  {equipped ? (
                    <div className="h-9 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Equipped</span>
                    </div>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onBuyOrEquipSkin(skin.id)}
                      className="h-9 w-full rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Equip Explorer
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyOrEquipSkin(skin.id)}
                      className={`h-9 w-full inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        canAfford
                          ? 'bg-orange-500 hover:bg-orange-400 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Fish className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Unlock · {skin.cost}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
