import { BookOpen, ChevronRight, Play, RotateCcw, RotateCw, Settings } from 'lucide-react';
import { DESTINATIONS, PENGUIN_SKINS, VillageProgress } from '../types/game';
import {
  CrystalShardIcon,
  EquipmentPackIcon,
  IceShopIcon,
  PenguinCrestIcon,
  PolarCompassIcon,
} from './CrystalIcons';
import { FishCoinBadge } from './IceCrystalShell';

interface StartOverlayProps {
  village: VillageProgress;
  onPlay: () => void;
  onOpenMap: () => void;
  onOpenCharacters: () => void;
  onOpenEquipment: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onOpenJourney: () => void;
  onRotatePreview: (dxPixels: number) => void;
}

export function StartOverlay({
  village,
  onPlay,
  onOpenMap,
  onOpenCharacters,
  onOpenEquipment,
  onOpenShop,
  onOpenSettings,
  onOpenJourney,
  onRotatePreview,
}: StartOverlayProps) {
  const activeDest =
    DESTINATIONS.find((d) => d.id === village.selectedDestination) ?? DESTINATIONS[0];
  const activeSkin =
    PENGUIN_SKINS.find((s) => s.id === village.equippedSkin) ?? PENGUIN_SKINS[0];

  const navItems = [
    {
      label: 'WORLD MAP',
      sub: `${village.unlockedDestinations.length}/${DESTINATIONS.length} Regions`,
      icon: PolarCompassIcon,
      accent: 'text-[#67e8f9]',
      onClick: onOpenMap,
    },
    {
      label: 'CHARACTERS',
      sub: `${village.unlockedSkins.length}/${PENGUIN_SKINS.length} Species`,
      icon: PenguinCrestIcon,
      accent: 'text-[#7dd3fc]',
      onClick: onOpenCharacters,
    },
    {
      label: 'EQUIPMENT',
      sub: 'Caps, Gear & Trails',
      icon: EquipmentPackIcon,
      accent: 'text-[#5eead4]',
      onClick: onOpenEquipment,
    },
    {
      label: 'SHOP',
      sub: 'Colony Upgrades',
      icon: IceShopIcon,
      accent: 'text-[#fcd34d]',
      onClick: onOpenShop,
    },
  ];

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 pointer-events-none">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="pointer-events-auto crystal-panel crystal-bevel px-5 py-2.5 flex items-center gap-3">
          <CrystalShardIcon className="w-6 h-6 text-[#67e8f9] shrink-0" />
          <div className="leading-tight">
            <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-white whitespace-nowrap">
              THE PENGUIN PATH
            </h1>
            <div className="text-[11px] sm:text-xs text-[#93c5fd] whitespace-nowrap">
              {activeSkin.name} · {activeDest.name}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5 shrink-0">
          <FishCoinBadge balance={village.fishBank} />
          <button
            type="button"
            onClick={onOpenJourney}
            className="h-11 px-4 rounded-2xl crystal-btn inline-flex items-center gap-2 text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#67e8f9]" aria-hidden="true" />
            <span className="hidden sm:inline">My Journey</span>
          </button>
        </div>
      </div>

      {/* Desktop Left-Rail Adventure Menu (keeps right-center 3D Penguin Hero 100% open) */}
      <div className="hidden lg:flex flex-1 items-center justify-between gap-8 min-h-0 my-4">
        <nav
          aria-label="Main Menu"
          className="pointer-events-auto w-80 crystal-panel crystal-bevel p-5 flex flex-col gap-3"
        >
          <div className="text-xs text-[#7dd3fc] font-semibold px-1">
            Ready to Explore · {activeDest.name}
          </div>

          <button
            type="button"
            onClick={onPlay}
            className="h-14 w-full crystal-btn-primary crystal-bevel px-5 inline-flex items-center justify-between font-display font-extrabold text-base tracking-wide whitespace-nowrap cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>PLAY</span>
            </span>
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="grid grid-cols-1 gap-2 pt-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="h-13 w-full px-4 rounded-2xl crystal-btn inline-flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="inline-flex items-center gap-3 min-w-0">
                    <Icon className={`w-5 h-5 shrink-0 ${item.accent}`} />
                    <span className="min-w-0">
                      <span className="block font-display text-sm font-bold text-white leading-tight whitespace-nowrap">
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-[#93c5fd] leading-tight whitespace-nowrap">
                        {item.sub}
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#7dd3fc] shrink-0" aria-hidden="true" />
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenSettings}
              className="h-11 w-full px-4 rounded-2xl crystal-subcard hover:border-[#67e8f9]/60 inline-flex items-center justify-between text-left cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-3">
                <Settings className="w-4 h-4 text-[#bae6fd] shrink-0" aria-hidden="true" />
                <span className="font-display text-sm font-bold text-[#e0f2fe] whitespace-nowrap">
                  SETTINGS
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#7dd3fc] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </nav>

        <div className="flex-1 h-full pointer-events-none" aria-hidden="true" />
      </div>

      {/* Desktop Bottom-Right Rotate Strip */}
      <div className="hidden lg:flex justify-end">
        <div className="pointer-events-auto crystal-panel crystal-bevel px-3.5 py-1.5 inline-flex items-center gap-2 text-xs text-[#bae6fd]">
          <button
            type="button"
            onClick={() => onRotatePreview(-44)}
            aria-label="Rotate penguin left"
            className="h-7 w-7 rounded-xl crystal-btn inline-flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="px-1 font-medium whitespace-nowrap">Drag Penguin 360°</span>
          <button
            type="button"
            onClick={() => onRotatePreview(44)}
            aria-label="Rotate penguin right"
            className="h-7 w-7 rounded-xl crystal-btn inline-flex items-center justify-center cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile Compact Bottom Dock (keeps upper/center penguin visible) */}
      <div className="lg:hidden flex flex-col items-center gap-2.5">
        <div className="pointer-events-auto crystal-panel crystal-bevel px-3 py-1 inline-flex items-center gap-2 text-[11px] text-[#bae6fd]">
          <button
            type="button"
            onClick={() => onRotatePreview(-44)}
            aria-label="Rotate penguin left"
            className="h-6 w-6 rounded-lg crystal-btn inline-flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
          </button>
          <span>Drag Penguin to Spin</span>
          <button
            type="button"
            onClick={() => onRotatePreview(44)}
            aria-label="Rotate penguin right"
            className="h-6 w-6 rounded-lg crystal-btn inline-flex items-center justify-center cursor-pointer"
          >
            <RotateCw className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>

        <div className="pointer-events-auto w-full crystal-panel crystal-bevel p-3 space-y-2">
          <button
            type="button"
            onClick={onPlay}
            className="h-12 w-full crystal-btn-primary crystal-bevel inline-flex items-center justify-center gap-2 font-display font-extrabold text-base tracking-wide whitespace-nowrap cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>PLAY</span>
          </button>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={onOpenMap}
              className="h-11 px-2 rounded-xl crystal-btn inline-flex items-center justify-center gap-1.5 text-white font-display font-bold text-[11px] whitespace-nowrap cursor-pointer"
            >
              <PolarCompassIcon className="w-3.5 h-3.5 text-[#67e8f9] shrink-0" />
              <span>WORLD MAP</span>
            </button>

            <button
              type="button"
              onClick={onOpenCharacters}
              className="h-11 px-2 rounded-xl crystal-btn inline-flex items-center justify-center gap-1.5 text-white font-display font-bold text-[11px] whitespace-nowrap cursor-pointer"
            >
              <PenguinCrestIcon className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0" />
              <span>CHARACTERS</span>
            </button>

            <button
              type="button"
              onClick={onOpenEquipment}
              className="h-11 px-2 rounded-xl crystal-btn inline-flex items-center justify-center gap-1.5 text-white font-display font-bold text-[11px] whitespace-nowrap cursor-pointer"
            >
              <EquipmentPackIcon className="w-3.5 h-3.5 text-[#5eead4] shrink-0" />
              <span>EQUIPMENT</span>
            </button>

            <button
              type="button"
              onClick={onOpenShop}
              className="h-11 px-2 rounded-xl crystal-btn inline-flex items-center justify-center gap-1.5 text-white font-display font-bold text-[11px] whitespace-nowrap cursor-pointer"
            >
              <IceShopIcon className="w-3.5 h-3.5 text-[#fcd34d] shrink-0" />
              <span>SHOP</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="col-span-2 h-11 px-2 rounded-xl crystal-btn inline-flex items-center justify-center gap-1.5 text-white font-display font-bold text-[11px] whitespace-nowrap cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[#bae6fd] shrink-0" />
              <span>SETTINGS</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
