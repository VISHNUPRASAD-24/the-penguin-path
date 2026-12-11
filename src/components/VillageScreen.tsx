import { ArrowLeft, Baby, Check, Sparkles } from 'lucide-react';
import { useState } from 'react';
import {
  PENGUIN_SKINS,
  PenguinSkinId,
  VILLAGE_ITEMS,
  VillageItemId,
  VillageProgress,
} from '../types/game';
import { EquipmentPackIcon, FishCoinIcon, IceShopIcon } from './CrystalIcons';
import {
  ConfirmPurchaseModal,
  FishCoinBadge,
  PurchaseConfirmationTarget,
  PurchaseSuccessToast,
} from './IceCrystalShell';

interface VillageScreenProps {
  village: VillageProgress;
  onBack: () => void;
  onOpenEquipment: () => void;
  onBuyItem: (id: VillageItemId) => boolean;
  onBuyOrEquipSkin: (id: PenguinSkinId) => boolean;
}

export function VillageScreen({
  village,
  onBack,
  onOpenEquipment,
  onBuyItem,
  onBuyOrEquipSkin,
}: VillageScreenProps) {
  const [tab, setTab] = useState<'buildings' | 'characters'>('buildings');
  const [confirmTarget, setConfirmTarget] = useState<PurchaseConfirmationTarget | null>(null);
  const [purchaseBusy, setPurchaseBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleConfirmPurchase = () => {
    if (!confirmTarget || purchaseBusy) return;
    setPurchaseBusy(true);
    const ok = confirmTarget.onConfirm();
    setPurchaseBusy(false);
    const name = confirmTarget.name;
    setConfirmTarget(null);
    if (ok) {
      showToast(`${name} unlocked!`);
    }
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      <PurchaseSuccessToast message={toastMessage} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-4 inline-flex items-center gap-2 rounded-2xl crystal-btn text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="crystal-panel crystal-bevel px-4 py-2 flex items-center gap-2.5">
            <IceShopIcon className="w-5 h-5 text-[#fcd34d] shrink-0" />
            <div className="leading-tight">
              <h2 className="font-display text-base sm:text-lg font-bold text-white whitespace-nowrap">
                Antarctic Colony Shop
              </h2>
              <div className="text-[11px] text-[#93c5fd] inline-flex items-center gap-1 whitespace-nowrap">
                <Baby className="w-3 h-3 text-[#6ee7b7]" aria-hidden="true" />
                <span>{village.totalRescuedAllTime} Penguins in Colony</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenEquipment}
            className="h-11 px-4 rounded-2xl crystal-btn inline-flex items-center gap-2 text-xs sm:text-sm font-display font-bold text-[#ecfeff] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <EquipmentPackIcon className="w-4 h-4 text-[#5eead4]" />
            <span>Outfitter</span>
          </button>
          <FishCoinBadge balance={village.fishBank} />
        </div>
      </div>

      <div className="pointer-events-auto mx-auto w-full max-w-5xl crystal-panel crystal-bevel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('buildings')}
              className={`px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'buildings'
                  ? 'bg-[#22d3ee] text-[#041c32] font-bold'
                  : 'crystal-subcard text-[#cbd5e1] hover:text-white'
              }`}
            >
              Igloos &amp; Decor ({village.unlockedItems.length}/{VILLAGE_ITEMS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('characters')}
              className={`px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'characters'
                  ? 'bg-[#22d3ee] text-[#041c32] font-bold'
                  : 'crystal-subcard text-[#cbd5e1] hover:text-white'
              }`}
            >
              Penguin Species ({village.unlockedSkins.length}/{PENGUIN_SKINS.length})
            </button>
          </div>

          <div className="text-xs text-[#93c5fd]">
            Build your Antarctic sanctuary with Fish Coins
          </div>
        </div>

        {tab === 'buildings' ? (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto crystal-scroll pr-1">
            {VILLAGE_ITEMS.map((item) => {
              const owned = village.unlockedItems.includes(item.id);
              const canAfford = village.fishBank >= item.cost;
              return (
                <div
                  key={item.id}
                  className="crystal-subcard rounded-2xl p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="text-[11px] text-[#67e8f9] font-semibold capitalize">
                      {item.category}
                    </div>
                    <div className="font-display text-sm font-bold text-white mt-0.5">
                      {item.name}
                    </div>
                    <p className="text-xs text-[#cbd5e1] mt-1 leading-snug">
                      {item.description}
                    </p>
                  </div>

                  {owned ? (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6ee7b7] pt-1">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Built in Colony</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() =>
                        setConfirmTarget({
                          category: 'Village Upgrade',
                          name: item.name,
                          description: item.description,
                          cost: item.cost,
                          onConfirm: () => onBuyItem(item.id),
                        })
                      }
                      className={`h-9 w-full inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                        canAfford
                          ? 'crystal-btn-amber cursor-pointer'
                          : 'bg-slate-800/80 border border-white/10 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <FishCoinIcon className="w-3.5 h-3.5" />
                      <span>Build · {item.cost}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto crystal-scroll pr-1">
            {PENGUIN_SKINS.map((skin) => {
              const unlocked = village.unlockedSkins.includes(skin.id);
              const equipped = village.equippedSkin === skin.id;
              const canAfford = village.fishBank >= skin.cost;

              return (
                <div
                  key={skin.id}
                  className={`rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 ${
                    equipped ? 'crystal-subcard-active' : 'crystal-subcard'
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
                    <p className="text-xs text-[#cbd5e1] mt-1 leading-snug">{skin.tagline}</p>
                  </div>

                  {equipped ? (
                    <div className="h-9 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#22d3ee]/20 border border-[#67e8f9]/55 text-[#ecfeff] text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5 text-[#67e8f9]" aria-hidden="true" />
                      <span>Selected</span>
                    </div>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (onBuyOrEquipSkin(skin.id)) {
                          showToast(`${skin.name} selected!`);
                        }
                      }}
                      className="h-9 w-full rounded-xl crystal-btn-primary text-xs font-extrabold cursor-pointer"
                    >
                      Select Penguin
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() =>
                        setConfirmTarget({
                          category: 'Penguin Species',
                          name: skin.name,
                          description: `${skin.speciesTag} — ${skin.tagline}`,
                          cost: skin.cost,
                          onConfirm: () => onBuyOrEquipSkin(skin.id),
                        })
                      }
                      className={`h-9 w-full inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                        canAfford
                          ? 'crystal-btn-amber cursor-pointer'
                          : 'bg-slate-800/80 border border-white/10 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <FishCoinIcon className="w-3.5 h-3.5" />
                      <span>Unlock · {skin.cost}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {confirmTarget && (
        <ConfirmPurchaseModal
          target={confirmTarget}
          balance={village.fishBank}
          busy={purchaseBusy}
          onCancel={() => setConfirmTarget(null)}
          onConfirm={handleConfirmPurchase}
        />
      )}
    </div>
  );
}
