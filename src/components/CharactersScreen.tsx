import { ArrowLeft, Check, RotateCcw, RotateCw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  PENGUIN_SKINS,
  PenguinSkinDef,
  PenguinSkinId,
  PreviewPose,
  VillageProgress,
} from '../types/game';
import { FishCoinIcon, IceLockIcon, PenguinCrestIcon } from './CrystalIcons';
import {
  ConfirmPurchaseModal,
  FishCoinBadge,
  PurchaseConfirmationTarget,
  PurchaseSuccessToast,
} from './IceCrystalShell';

interface CharactersScreenProps {
  village: VillageProgress;
  onBack: () => void;
  onBuyOrEquipSkin: (id: PenguinSkinId) => boolean;
  onPreviewSkin: (skinId?: PenguinSkinId) => void;
  onSetPose: (pose: PreviewPose) => void;
  onRotatePreview: (dxPixels: number) => void;
  onResetPreviewYaw: () => void;
}

const POSES: Array<{ id: PreviewPose; label: string }> = [
  { id: 'idle', label: 'Idle' },
  { id: 'run', label: 'Run' },
  { id: 'jump', label: 'Jump' },
  { id: 'swim', label: 'Swim' },
  { id: 'glide', label: 'Glide' },
];

export function CharactersScreen({
  village,
  onBack,
  onBuyOrEquipSkin,
  onPreviewSkin,
  onSetPose,
  onRotatePreview,
  onResetPreviewYaw,
}: CharactersScreenProps) {
  const [focusedSkinId, setFocusedSkinId] = useState<PenguinSkinId>(village.equippedSkin);
  const [pose, setPose] = useState<PreviewPose>('idle');
  const [confirmTarget, setConfirmTarget] = useState<PurchaseConfirmationTarget | null>(null);
  const [purchaseBusy, setPurchaseBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const focusedSkin =
    PENGUIN_SKINS.find((s) => s.id === focusedSkinId) ?? PENGUIN_SKINS[0];
  const isUnlocked = village.unlockedSkins.includes(focusedSkin.id);
  const isEquipped = village.equippedSkin === focusedSkin.id;

  useEffect(() => {
    onPreviewSkin(focusedSkinId);
  }, [focusedSkinId, onPreviewSkin]);

  useEffect(() => {
    return () => {
      onPreviewSkin(undefined);
      onSetPose('idle');
    };
  }, [onPreviewSkin, onSetPose]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handlePoseChange = (nextPose: PreviewPose) => {
    setPose(nextPose);
    onSetPose(nextPose);
  };

  const handleRequestUnlock = (skin: PenguinSkinDef) => {
    if (village.unlockedSkins.includes(skin.id) || purchaseBusy) return;
    setConfirmTarget({
      category: 'Penguin Species',
      name: skin.name,
      description: `${skin.speciesTag} — ${skin.tagline}`,
      cost: skin.cost,
      onConfirm: () => onBuyOrEquipSkin(skin.id),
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
      showToast(`${name} unlocked & selected!`);
    }
  };

  const renderPrimaryAction = (compact = false) => {
    if (isEquipped) {
      return (
        <div
          className={`${
            compact ? 'h-10 px-4 text-xs' : 'h-12 px-5 text-sm w-full'
          } rounded-2xl bg-[#22d3ee]/20 border border-[#67e8f9]/70 text-[#ecfeff] inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap`}
        >
          <Sparkles className="w-4 h-4 text-[#67e8f9] shrink-0" aria-hidden="true" />
          <span>Selected Explorer</span>
        </div>
      );
    }
    if (isUnlocked) {
      return (
        <button
          type="button"
          onClick={() => {
            if (onBuyOrEquipSkin(focusedSkin.id)) {
              showToast(`${focusedSkin.name} selected!`);
            }
          }}
          className={`${
            compact ? 'h-10 px-5 text-xs' : 'h-12 px-5 text-sm w-full'
          } rounded-2xl crystal-btn-primary font-display font-extrabold whitespace-nowrap cursor-pointer`}
        >
          Select Penguin
        </button>
      );
    }
    const canAfford = village.fishBank >= focusedSkin.cost;
    return (
      <button
        type="button"
        disabled={!canAfford}
        onClick={() => handleRequestUnlock(focusedSkin)}
        className={`${
          compact ? 'h-10 px-5 text-xs' : 'h-12 px-5 text-sm w-full'
        } rounded-2xl inline-flex items-center justify-center gap-2 font-display font-extrabold whitespace-nowrap ${
          canAfford
            ? 'crystal-btn-amber cursor-pointer'
            : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed'
        }`}
      >
        <FishCoinIcon className="w-4 h-4 shrink-0" />
        <span>
          {canAfford
            ? `Unlock · ${focusedSkin.cost}`
            : `Need ${focusedSkin.cost - village.fishBank} more`}
        </span>
      </button>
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
              onPreviewSkin(undefined);
              onBack();
            }}
            className="h-11 px-4 inline-flex items-center gap-2 rounded-2xl crystal-btn text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="crystal-panel crystal-bevel px-4 py-2 flex items-center gap-2.5">
            <PenguinCrestIcon className="w-5 h-5 text-[#67e8f9] shrink-0" />
            <div className="leading-tight">
              <h2 className="font-display text-base sm:text-lg font-bold text-white whitespace-nowrap">
                Penguin Sanctuary
              </h2>
              <div className="text-[11px] text-[#93c5fd] whitespace-nowrap">
                {village.unlockedSkins.length} of {PENGUIN_SKINS.length} Species Unlocked
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-auto">
          <FishCoinBadge balance={village.fishBank} />
        </div>
      </div>

      {/* Desktop Left + Unobstructed Center Pedestal + Right Roster */}
      <div className="hidden lg:flex flex-1 items-center justify-between gap-6 min-h-0 my-3">
        <aside className="pointer-events-auto w-80 crystal-panel crystal-bevel p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#67e8f9] font-semibold">
              <span>{focusedSkin.speciesTag}</span>
              <span aria-hidden="true">·</span>
              <span>
                {isEquipped
                  ? 'Active Explorer'
                  : isUnlocked
                    ? 'Unlocked'
                    : `${focusedSkin.cost} Fish Coins`}
              </span>
            </div>

            <h3 className="font-display text-2xl font-extrabold text-white mt-1.5 text-balance">
              {focusedSkin.name}
            </h3>

            <p className="mt-2.5 text-sm text-[#cbd5e1] leading-relaxed">
              {focusedSkin.tagline}
            </p>

            <div className="mt-4 pt-3.5 border-t border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#93c5fd]">
                <span>Distinctive Build</span>
                <span className="text-white font-semibold">{focusedSkin.traits.split(' · ')[0]}</span>
              </div>
              <div className="flex items-center justify-between text-[#93c5fd]">
                <span>Signature Detail</span>
                <span className="text-[#a5f3fc] font-semibold">
                  {focusedSkin.traits.split(' · ')[1] ?? 'Classic'}
                </span>
              </div>
            </div>
          </div>

          <div>{renderPrimaryAction(false)}</div>
        </aside>

        <div className="flex-1 h-full pointer-events-none" aria-hidden="true" />

        <aside className="pointer-events-auto w-80 crystal-panel crystal-bevel p-4 flex flex-col gap-3 max-h-[66vh]">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-sm font-bold text-white">Select Species</span>
            <span className="text-xs text-[#7dd3fc] font-mono-tabular">
              {PENGUIN_SKINS.length} Penguins
            </span>
          </div>

          <div className="flex-1 overflow-y-auto crystal-scroll pr-1 space-y-2">
            {PENGUIN_SKINS.map((skin) => {
              const unlocked = village.unlockedSkins.includes(skin.id);
              const equipped = village.equippedSkin === skin.id;
              const focused = focusedSkinId === skin.id;

              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => setFocusedSkinId(skin.id)}
                  className={`w-full text-left rounded-2xl p-3 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    focused ? 'crystal-subcard-active' : 'crystal-subcard hover:border-[#67e8f9]/55'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-9 h-9 rounded-xl bg-[#071930] border border-white/15 flex items-center justify-center shrink-0">
                      <span
                        className="w-5 h-5 rounded-full border border-white/40"
                        style={{
                          backgroundColor: `#${skin.plumageHex.toString(16).padStart(6, '0')}`,
                        }}
                      />
                      <span
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border border-[#071930]"
                        style={{
                          backgroundColor: `#${skin.accentHex.toString(16).padStart(6, '0')}`,
                        }}
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-white truncate">
                        {skin.name}
                      </div>
                      <div className="text-[11px] text-[#93c5fd] truncate">
                        {skin.speciesTag}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    {equipped ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#67e8f9]">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Active</span>
                      </span>
                    ) : unlocked ? (
                      <span className="text-xs font-semibold text-[#6ee7b7]">Owned</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-bold text-[#fcd34d]">
                        <IceLockIcon className="w-3.5 h-3.5 text-[#7dd3fc]" />
                        <span>{skin.cost}</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Desktop Compact Bottom Bar: Rotation + Pose Controls Only */}
      <div className="hidden lg:flex items-center justify-center gap-3">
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
            <span className="px-1.5 font-medium whitespace-nowrap">Drag 360°</span>
            <button
              type="button"
              onClick={() => onRotatePreview(45)}
              aria-label="Rotate penguin right"
              className="h-8 w-8 rounded-xl crystal-btn inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onResetPreviewYaw}
              className="h-8 px-2.5 rounded-xl crystal-btn text-[11px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Reset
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

      {/* Mobile & Tablet Compact Bottom Dock (keeps upper/center penguin 100% visible) */}
      <div className="lg:hidden pointer-events-auto crystal-panel crystal-bevel p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-display text-base font-extrabold text-white truncate">
              {focusedSkin.name}
            </div>
            <div className="text-[11px] text-[#7dd3fc] truncate">
              {focusedSkin.speciesTag} ·{' '}
              {isEquipped ? 'Active' : isUnlocked ? 'Unlocked' : `${focusedSkin.cost} Fish Coins`}
            </div>
          </div>
          <div className="shrink-0">{renderPrimaryAction(true)}</div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto crystal-scroll">
            {POSES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePoseChange(p.id)}
                className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  pose === p.id ? 'bg-[#22d3ee] text-[#041c32] font-bold' : 'bg-white/8 text-[#cbd5e1]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onRotatePreview(-45)}
              aria-label="Rotate left"
              className="h-7 w-7 rounded-lg crystal-btn inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onRotatePreview(45)}
              aria-label="Rotate right"
              className="h-7 w-7 rounded-lg crystal-btn inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto crystal-scroll pb-0.5">
          {PENGUIN_SKINS.map((skin) => {
            const unlocked = village.unlockedSkins.includes(skin.id);
            const equipped = village.equippedSkin === skin.id;
            const focused = focusedSkinId === skin.id;

            return (
              <button
                key={skin.id}
                type="button"
                onClick={() => setFocusedSkinId(skin.id)}
                className={`shrink-0 w-32 text-left rounded-xl p-2.5 cursor-pointer ${
                  focused ? 'crystal-subcard-active' : 'crystal-subcard'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/40"
                    style={{
                      backgroundColor: `#${skin.plumageHex.toString(16).padStart(6, '0')}`,
                    }}
                  />
                  {equipped ? (
                    <Check className="w-3 h-3 text-[#67e8f9]" />
                  ) : !unlocked ? (
                    <IceLockIcon className="w-3 h-3 text-[#7dd3fc]" />
                  ) : null}
                </div>
                <div className="mt-1.5 font-display text-xs font-bold text-white truncate">
                  {skin.name}
                </div>
                <div className="text-[10px] font-mono-tabular text-[#fcd34d]">
                  {equipped ? 'Active' : unlocked ? 'Owned' : `${skin.cost} Fish`}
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
