import { ArrowLeft, Check, RotateCcw, RotateCw, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  EQUIPMENT_ITEMS,
  EquipmentId,
  EquipmentItemDef,
  EquipmentSlot,
  GearAccessoryId,
  HeadAccessoryId,
  PreviewPose,
  ScarfAccessoryId,
  TrailEffectId,
  VillageProgress,
} from '../types/game';
import { EquipmentPackIcon, FishCoinIcon, IceLockIcon } from './CrystalIcons';
import {
  ConfirmPurchaseModal,
  FishCoinBadge,
  PurchaseConfirmationTarget,
  PurchaseSuccessToast,
} from './IceCrystalShell';

interface EquipmentScreenProps {
  village: VillageProgress;
  onBack: () => void;
  onBuyOrEquip: (id: EquipmentId) => boolean;
  onUnequipSlot: (slot: EquipmentSlot) => void;
  onPreviewEquipment: (options?: {
    head?: HeadAccessoryId;
    scarf?: ScarfAccessoryId;
    gear?: GearAccessoryId;
    trail?: TrailEffectId;
  }) => void;
  onSetPose: (pose: PreviewPose) => void;
  onRotatePreview: (dxPixels: number) => void;
  onSetPreviewYaw: (yawRadians: number) => void;
}

const SLOTS: Array<{ id: EquipmentSlot; label: string; subtitle: string }> = [
  { id: 'head', label: 'Headwear', subtitle: 'Caps, hats & snow goggles' },
  { id: 'scarf', label: 'Winter Scarves', subtitle: 'Knitted polar neckwear' },
  { id: 'gear', label: 'Packs & Outfits', subtitle: 'Backpacks & expedition vests' },
  { id: 'trail', label: 'Crystal Trails', subtitle: 'Aurora, snow & ice wakes' },
];

const POSES: Array<{ id: PreviewPose; label: string }> = [
  { id: 'idle', label: 'Idle' },
  { id: 'run', label: 'Run' },
  { id: 'jump', label: 'Jump' },
  { id: 'swim', label: 'Swim' },
  { id: 'glide', label: 'Glide' },
];

function getItemName(id: string): string {
  if (id === 'none') return 'None';
  return EQUIPMENT_ITEMS.find((i) => i.id === id)?.name ?? 'None';
}

export function EquipmentScreen({
  village,
  onBack,
  onBuyOrEquip,
  onUnequipSlot,
  onPreviewEquipment,
  onSetPose,
  onRotatePreview,
  onSetPreviewYaw,
}: EquipmentScreenProps) {
  const [slot, setSlot] = useState<EquipmentSlot>('head');
  const [focusedId, setFocusedId] = useState<EquipmentId | null>(null);
  const [pose, setPose] = useState<PreviewPose>('idle');
  const [confirmTarget, setConfirmTarget] = useState<PurchaseConfirmationTarget | null>(null);
  const [purchaseBusy, setPurchaseBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const items = EQUIPMENT_ITEMS.filter((item) => item.slot === slot);
  const activeIdInSlot =
    slot === 'head'
      ? village.equippedHead
      : slot === 'scarf'
        ? village.equippedScarf
        : slot === 'gear'
          ? village.equippedGear
          : village.equippedTrail;

  const focusedItem =
    items.find((i) => i.id === focusedId) ??
    items.find((i) => i.id === activeIdInSlot) ??
    items[0];

  useEffect(() => {
    if (!focusedItem) return;
    if (slot === 'head') {
      onPreviewEquipment({ head: focusedItem.id as HeadAccessoryId });
    } else if (slot === 'scarf') {
      onPreviewEquipment({ scarf: focusedItem.id as ScarfAccessoryId });
    } else if (slot === 'gear') {
      onPreviewEquipment({ gear: focusedItem.id as GearAccessoryId });
    } else if (slot === 'trail') {
      onPreviewEquipment({ trail: focusedItem.id as TrailEffectId });
    }
  }, [slot, focusedItem, onPreviewEquipment]);

  useEffect(() => {
    return () => {
      onPreviewEquipment(undefined);
      onSetPose('idle');
    };
  }, [onPreviewEquipment, onSetPose]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleTabChange = (nextSlot: EquipmentSlot) => {
    setSlot(nextSlot);
    setFocusedId(null);
    if (nextSlot === 'trail' && pose === 'idle') {
      setPose('run');
      onSetPose('run');
    }
    if (nextSlot === 'gear') {
      onSetPreviewYaw(0.45);
    } else if (nextSlot === 'head' || nextSlot === 'scarf') {
      onSetPreviewYaw(Math.PI - 0.28);
    }
  };

  const handlePoseChange = (nextPose: PreviewPose) => {
    setPose(nextPose);
    onSetPose(nextPose);
  };

  const handleRequestUnlock = (item: EquipmentItemDef) => {
    if (village.unlockedEquipment.includes(item.id) || purchaseBusy) return;
    setConfirmTarget({
      category: 'Equipment',
      name: item.name,
      description: item.description,
      cost: item.cost,
      onConfirm: () => onBuyOrEquip(item.id),
    });
  };

  const handleConfirmPurchase = () => {
    if (!confirmTarget || purchaseBusy) return;
    setPurchaseBusy(true);
    const ok = confirmTarget.onConfirm();
    setPurchaseBusy(false);
    const name = confirmTarget.name;
    setConfirmTarget(null);
    if (ok) {
      showToast(`${name} unlocked & equipped!`);
    }
  };

  const isOwned = focusedItem ? village.unlockedEquipment.includes(focusedItem.id) : false;
  const isEquipped = focusedItem ? activeIdInSlot === focusedItem.id : false;

  const renderAccessoryAction = (compact = false) => {
    if (!focusedItem) return null;
    const canAfford = village.fishBank >= focusedItem.cost;

    return (
      <div className="flex items-center gap-2">
        {slot !== 'scarf' && activeIdInSlot !== 'none' && (
          <button
            type="button"
            onClick={() => {
              onUnequipSlot(slot);
              showToast(`Unequipped ${slot}`);
            }}
            className={`${
              compact ? 'h-9 px-3 text-xs' : 'h-11 px-4 text-xs'
            } rounded-2xl crystal-btn inline-flex items-center gap-1.5 font-semibold text-[#cbd5e1] whitespace-nowrap shrink-0 cursor-pointer`}
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Unequip</span>
          </button>
        )}

        {isEquipped ? (
          <div
            className={`${
              compact ? 'h-9 px-3.5 text-xs' : 'h-11 flex-1 px-4 text-sm'
            } rounded-2xl bg-[#22d3ee]/20 border border-[#67e8f9]/70 text-[#ecfeff] inline-flex items-center justify-center gap-1.5 font-bold whitespace-nowrap`}
          >
            <Sparkles className="w-4 h-4 text-[#67e8f9]" aria-hidden="true" />
            <span>Equipped</span>
          </div>
        ) : isOwned ? (
          <button
            type="button"
            onClick={() => {
              if (onBuyOrEquip(focusedItem.id)) {
                showToast(`${focusedItem.name} equipped!`);
              }
            }}
            className={`${
              compact ? 'h-9 px-4 text-xs' : 'h-11 flex-1 px-4 text-sm'
            } rounded-2xl crystal-btn-primary font-display font-extrabold whitespace-nowrap cursor-pointer`}
          >
            Equip
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => handleRequestUnlock(focusedItem)}
            className={`${
              compact ? 'h-9 px-4 text-xs' : 'h-11 flex-1 px-4 text-sm'
            } rounded-2xl inline-flex items-center justify-center gap-1.5 font-display font-extrabold whitespace-nowrap ${
              canAfford
                ? 'crystal-btn-amber cursor-pointer'
                : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed'
            }`}
          >
            <FishCoinIcon className="w-4 h-4 shrink-0" />
            <span>
              {canAfford
                ? `Purchase · ${focusedItem.cost}`
                : `Need ${focusedItem.cost - village.fishBank} more`}
            </span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      <PurchaseSuccessToast message={toastMessage} />

      <div className="flex items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onPreviewEquipment(undefined);
              onBack();
            }}
            className="h-11 px-4 inline-flex items-center gap-2 rounded-2xl crystal-btn text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="crystal-panel crystal-bevel px-4 py-2 flex items-center gap-2.5">
            <EquipmentPackIcon className="w-5 h-5 text-[#67e8f9] shrink-0" />
            <div className="leading-tight">
              <h2 className="font-display text-base sm:text-lg font-bold text-white whitespace-nowrap">
                Expedition Outfitter
              </h2>
              <div className="text-[11px] text-[#93c5fd] whitespace-nowrap">
                {village.unlockedEquipment.length} of {EQUIPMENT_ITEMS.length} Accessories Unlocked
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-auto">
          <FishCoinBadge balance={village.fishBank} />
        </div>
      </div>

      {/* Desktop Left Category Side Panel + Unobstructed Center Pedestal + Right Cards Panel */}
      <div className="hidden lg:flex flex-1 items-center justify-between gap-6 min-h-0 my-3">
        <aside className="pointer-events-auto w-76 crystal-panel crystal-bevel p-4 flex flex-col gap-4">
          <div>
            <div className="text-xs font-semibold text-[#67e8f9] px-1 mb-2">
              Categories
            </div>
            <div className="space-y-1.5">
              {SLOTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleTabChange(s.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer ${
                    slot === s.id
                      ? 'crystal-subcard-active text-white'
                      : 'crystal-subcard text-[#cbd5e1] hover:border-[#67e8f9]/55'
                  }`}
                >
                  <div className="font-display text-sm font-bold">{s.label}</div>
                  <div className="text-[11px] text-[#93c5fd]">{s.subtitle}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="text-xs font-semibold text-[#67e8f9] px-1">
              Equipped Loadout
            </div>
            <div className="space-y-1.5 text-xs">
              {(
                [
                  { slotKey: 'head', label: 'Head', value: village.equippedHead, removable: true },
                  { slotKey: 'scarf', label: 'Scarf', value: village.equippedScarf, removable: false },
                  { slotKey: 'gear', label: 'Gear', value: village.equippedGear, removable: true },
                  { slotKey: 'trail', label: 'Trail', value: village.equippedTrail, removable: true },
                ] as const
              ).map((entry) => (
                <div
                  key={entry.slotKey}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
                >
                  <span className="text-[#93c5fd]">{entry.label}</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-white font-medium truncate">
                      {getItemName(entry.value)}
                    </span>
                    {entry.removable && entry.value !== 'none' && (
                      <button
                        type="button"
                        onClick={() => onUnequipSlot(entry.slotKey)}
                        aria-label={`Unequip ${entry.label}`}
                        className="text-[#7dd3fc] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="flex-1 h-full pointer-events-none" aria-hidden="true" />

        <aside className="pointer-events-auto w-80 crystal-panel crystal-bevel p-4 flex flex-col justify-between gap-3 max-h-[68vh]">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-sm font-bold text-white">
              {SLOTS.find((s) => s.id === slot)?.label}
            </span>
            <span className="text-xs text-[#7dd3fc] font-mono-tabular">
              {items.length} Items
            </span>
          </div>

          <div className="flex-1 overflow-y-auto crystal-scroll pr-1 grid grid-cols-1 gap-2">
            {items.map((item) => {
              const owned = village.unlockedEquipment.includes(item.id);
              const equipped = activeIdInSlot === item.id;
              const focused = focusedItem?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFocusedId(item.id)}
                  className={`text-left rounded-2xl p-3 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    focused ? 'crystal-subcard-active' : 'crystal-subcard hover:border-[#67e8f9]/55'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-8 h-8 rounded-xl border border-white/35 shrink-0"
                      style={{ backgroundColor: item.swatchHex }}
                    />
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#93c5fd] truncate">
                        {item.description}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    {equipped ? (
                      <Check className="w-4 h-4 text-[#67e8f9]" aria-hidden="true" />
                    ) : owned ? (
                      <span className="text-xs font-semibold text-[#6ee7b7]">Owned</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-bold text-[#fcd34d]">
                        <IceLockIcon className="w-3.5 h-3.5 text-[#7dd3fc]" />
                        <span>{item.cost}</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {focusedItem && (
            <div className="pt-3 border-t border-white/10 space-y-3">
              <div>
                <div className="font-display text-base font-extrabold text-white">
                  {focusedItem.name}
                </div>
                <p className="text-xs text-[#cbd5e1] mt-0.5 leading-snug">
                  {focusedItem.description}
                </p>
              </div>
              {renderAccessoryAction(false)}
            </div>
          )}
        </aside>
      </div>

      {/* Desktop Bottom Center Bar: 360° Rotation (Front/Back) + Pose Controls */}
      <div className="hidden lg:flex items-center justify-center">
        <div className="pointer-events-auto crystal-panel crystal-bevel px-4 py-2 flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs text-[#bae6fd]">
            <button
              type="button"
              onClick={() => onRotatePreview(-45)}
              aria-label="Rotate penguin left"
              className="h-8 w-8 rounded-xl crystal-btn inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSetPreviewYaw(Math.PI - 0.28)}
              className="h-8 px-2.5 rounded-xl crystal-btn text-[11px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => onSetPreviewYaw(0.28)}
              className="h-8 px-2.5 rounded-xl crystal-btn text-[11px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => onRotatePreview(45)}
              aria-label="Rotate penguin right"
              className="h-8 w-8 rounded-xl crystal-btn inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="h-5 w-px bg-white/15" aria-hidden="true" />

          <div className="flex items-center gap-1">
            {POSES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePoseChange(p.id)}
                className={`h-8 px-3 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  pose === p.id
                    ? 'bg-[#22d3ee] text-[#041c32] font-bold'
                    : 'text-[#cbd5e1] hover:text-white hover:bg-white/10'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Compact Bottom Outfitter Dock (keeps upper/center penguin 100% clear) */}
      <div className="lg:hidden pointer-events-auto crystal-panel crystal-bevel p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto crystal-scroll">
          {SLOTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleTabChange(s.id)}
              className={`h-8 px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                slot === s.id
                  ? 'bg-[#22d3ee] text-[#041c32] font-bold'
                  : 'crystal-subcard text-[#cbd5e1]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {focusedItem && (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold text-white truncate">
                {focusedItem.name}
              </div>
              <div className="text-[11px] text-[#7dd3fc] truncate">
                {isEquipped
                  ? 'Equipped'
                  : isOwned
                    ? 'Owned'
                    : `${focusedItem.cost} Fish Coins`}
              </div>
            </div>
            <div className="shrink-0">{renderAccessoryAction(true)}</div>
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto crystal-scroll pb-0.5">
          {items.map((item) => {
            const owned = village.unlockedEquipment.includes(item.id);
            const equipped = activeIdInSlot === item.id;
            const focused = focusedItem?.id === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFocusedId(item.id)}
                className={`shrink-0 w-32 text-left rounded-xl p-2.5 cursor-pointer ${
                  focused ? 'crystal-subcard-active' : 'crystal-subcard'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: item.swatchHex }}
                  />
                  {equipped ? (
                    <Check className="w-3 h-3 text-[#67e8f9]" />
                  ) : !owned ? (
                    <IceLockIcon className="w-3 h-3 text-[#7dd3fc]" />
                  ) : null}
                </div>
                <div className="mt-1.5 font-display text-xs font-bold text-white truncate">
                  {item.name}
                </div>
                <div className="text-[10px] font-mono-tabular text-[#fcd34d]">
                  {equipped ? 'Equipped' : owned ? 'Owned' : `${item.cost} Fish`}
                </div>
              </button>
            );
          })}
        </div>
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
