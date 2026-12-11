import { ArrowLeft, Check, Compass, Play, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { DESTINATIONS, DestinationDef, DestinationId, VillageProgress } from '../types/game';
import { FishCoinIcon, IceLockIcon, PolarCompassIcon } from './CrystalIcons';
import {
  ConfirmPurchaseModal,
  FishCoinBadge,
  PurchaseConfirmationTarget,
  PurchaseSuccessToast,
} from './IceCrystalShell';

interface WorldMapScreenProps {
  village: VillageProgress;
  onBack: () => void;
  onBuyDestination: (id: DestinationId) => boolean;
  onSelectDestination: (id: DestinationId) => boolean;
  onPlayDestination: (id: DestinationId) => void;
}

const MAP_CONNECTIONS: Array<[DestinationId, DestinationId]> = [
  ['antarctic_home', 'frozen_forest'],
  ['frozen_forest', 'ice_valley'],
  ['ice_valley', 'ocean_depths'],
  ['ice_valley', 'crystal_caves'],
  ['crystal_caves', 'blizzard_mountains'],
  ['blizzard_mountains', 'aurora_kingdom'],
];

function DestinationVisualPreview({ dest, unlocked }: { dest: DestinationDef; unlocked: boolean }) {
  return (
    <div
      className="relative h-40 w-full rounded-2xl overflow-hidden border border-[#7dd3fc]/30 shadow-inner"
      style={{
        background: `linear-gradient(180deg, ${dest.skyTopHex} 0%, ${dest.skyBottomHex} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 360 150"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {dest.id === 'aurora_kingdom' && (
          <>
            <path
              d="M0 32 C85 8, 170 54, 265 18 C310 2, 340 24, 360 14 L360 55 C280 65, 190 36, 95 62 C45 72, 20 55, 0 58 Z"
              fill="#34d399"
              fillOpacity="0.34"
            />
            <path
              d="M0 44 C105 18, 215 62, 360 32 L360 66 C240 80, 140 50, 0 70 Z"
              fill="#a855f7"
              fillOpacity="0.26"
            />
            <circle cx="52" cy="24" r="1.8" fill="#fef9c3" />
            <circle cx="144" cy="18" r="1.4" fill="#e0f2fe" />
            <circle cx="242" cy="26" r="2" fill="#bbf7d0" />
            <circle cx="312" cy="20" r="1.5" fill="#e0f2fe" />
          </>
        )}

        {dest.id === 'ocean_depths' && (
          <>
            <path
              d="M0 64 Q60 54 120 64 T240 64 T360 64 L360 150 L0 150 Z"
              fill="#0c4a6e"
              fillOpacity="0.58"
            />
            <path
              d="M28 148 L42 104 L54 148 M46 148 L62 112 L72 148"
              fill="#f97316"
              fillOpacity="0.82"
            />
            <path
              d="M280 148 Q272 118 286 92 Q298 118 292 148 Z"
              fill="#2dd4bf"
              fillOpacity="0.72"
            />
            <circle cx="115" cy="96" r="4" fill="#bae6fd" fillOpacity="0.6" />
            <circle cx="126" cy="82" r="2.5" fill="#bae6fd" fillOpacity="0.5" />
            <circle cx="222" cy="108" r="5" fill="#bae6fd" fillOpacity="0.55" />
          </>
        )}

        {dest.id === 'crystal_caves' && (
          <>
            <path d="M0 0 L70 0 L48 56 L22 0 Z" fill="#38bdf8" fillOpacity="0.48" />
            <path d="M120 0 L175 0 L150 42 L134 0 Z" fill="#818cf8" fillOpacity="0.42" />
            <path d="M260 0 L340 0 L300 62 L276 0 Z" fill="#22d3ee" fillOpacity="0.45" />
            <polygon points="48,148 76,78 104,148" fill="#38bdf8" fillOpacity="0.75" />
            <polygon points="246,148 278,68 310,148" fill="#818cf8" fillOpacity="0.78" />
          </>
        )}

        {dest.id === 'frozen_forest' && (
          <>
            <polygon points="46,125 66,64 86,125" fill="#1e565c" />
            <polygon points="52,102 66,64 80,102" fill="#e0f2fe" />
            <polygon points="104,128 122,74 140,128" fill="#18474d" />
            <polygon points="109,106 122,74 135,106" fill="#e0f2fe" />
            <polygon points="262,126 286,56 310,126" fill="#1e565c" />
            <polygon points="270,96 286,56 302,96" fill="#e0f2fe" />
          </>
        )}

        {dest.id !== 'ocean_depths' && (
          <>
            <path
              d="M0 112 L58 68 L118 106 L186 54 L256 102 L318 64 L360 98 L360 150 L0 150 Z"
              fill={dest.id === 'aurora_kingdom' ? '#142c4c' : '#9ed4ef'}
              fillOpacity="0.58"
            />
            <path
              d="M0 124 Q90 110 180 122 T360 118 L360 150 L0 150 Z"
              fill={dest.id === 'aurora_kingdom' ? '#22476e' : '#f1f9fe'}
            />
          </>
        )}
      </svg>

      <div className="relative z-10 h-full p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
            {dest.regionLabel}
          </span>
          {!unlocked && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#fef3c7] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
              <IceLockIcon className="w-3.5 h-3.5 text-[#7dd3fc]" />
              <span>Locked</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function WorldMapScreen({
  village,
  onBack,
  onBuyDestination,
  onSelectDestination,
  onPlayDestination,
}: WorldMapScreenProps) {
  const [focusedId, setFocusedId] = useState<DestinationId>(village.selectedDestination);
  const [confirmTarget, setConfirmTarget] = useState<PurchaseConfirmationTarget | null>(null);
  const [purchaseBusy, setPurchaseBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const focusedDest =
    DESTINATIONS.find((d) => d.id === focusedId) ?? DESTINATIONS[0];
  const isUnlocked = village.unlockedDestinations.includes(focusedDest.id);
  const isSelected = village.selectedDestination === focusedDest.id;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleRequestUnlock = (dest: DestinationDef) => {
    if (village.unlockedDestinations.includes(dest.id) || purchaseBusy) return;
    setConfirmTarget({
      category: 'Destination',
      name: dest.name,
      description: dest.description,
      cost: dest.cost,
      onConfirm: () => onBuyDestination(dest.id),
    });
  };

  const handleConfirmPurchase = () => {
    if (!confirmTarget || purchaseBusy) return;
    setPurchaseBusy(true);
    const ok = confirmTarget.onConfirm();
    setPurchaseBusy(false);
    const purchasedName = confirmTarget.name;
    setConfirmTarget(null);
    if (ok) {
      showToast(`${purchasedName} unlocked!`);
    }
  };

  const getDestById = (id: DestinationId) => DESTINATIONS.find((d) => d.id === id);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 bg-[#06182d]/68 overflow-y-auto crystal-scroll">
      <PurchaseSuccessToast message={toastMessage} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-4 inline-flex items-center gap-2 rounded-2xl crystal-btn text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="crystal-panel crystal-bevel px-4 py-2 flex items-center gap-2.5">
            <PolarCompassIcon className="w-5 h-5 text-[#67e8f9] shrink-0" />
            <div className="leading-tight">
              <h2 className="font-display text-base sm:text-lg font-bold text-white whitespace-nowrap">
                Antarctic World Map
              </h2>
              <div className="text-[11px] text-[#93c5fd] whitespace-nowrap">
                {village.unlockedDestinations.length} of {DESTINATIONS.length} Regions Charted
              </div>
            </div>
          </div>
        </div>

        <FishCoinBadge balance={village.fishBank} />
      </div>

      <div className="my-4 mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 crystal-panel crystal-bevel p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-[#67e8f9] inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Select a Polar Region</span>
            </span>
            <span className="text-xs text-[#93c5fd]">
              Connected Antarctic Expedition Chart
            </span>
          </div>

          <div className="relative w-full aspect-[16/10] min-h-[280px] rounded-2xl overflow-hidden border border-[#67e8f9]/35 bg-gradient-to-b from-[#082240] via-[#0e395f] to-[#071c36]">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="continentGlow" cx="52%" cy="55%" r="48%">
                  <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="100" height="100" fill="url(#continentGlow)" />

              <circle cx="50" cy="50" r="42" fill="none" stroke="#67e8f9" strokeOpacity="0.12" strokeWidth="0.3" strokeDasharray="1.5 2" />
              <circle cx="50" cy="50" r="28" fill="none" stroke="#67e8f9" strokeOpacity="0.1" strokeWidth="0.25" />

              <path
                d="M 10 74 C 12 58, 22 46, 36 42 C 44 30, 56 26, 68 20 C 78 14, 88 18, 90 29 C 92 43, 86 58, 76 68 C 72 80, 62 88, 48 84 C 34 86, 16 86, 10 74 Z"
                fill="#164770"
                fillOpacity="0.78"
                stroke="#7dd3fc"
                strokeOpacity="0.5"
                strokeWidth="0.65"
              />

              <path
                d="M 18 72 C 24 60, 32 52, 44 50 C 52 40, 62 36, 74 34 C 80 42, 76 58, 66 66 C 54 74, 34 78, 18 72 Z"
                fill="#246394"
                fillOpacity="0.58"
              />

              {MAP_CONNECTIONS.map(([fromId, toId]) => {
                const a = getDestById(fromId);
                const b = getDestById(toId);
                if (!a || !b) return null;
                const bothUnlocked =
                  village.unlockedDestinations.includes(fromId) &&
                  village.unlockedDestinations.includes(toId);
                return (
                  <line
                    key={`${fromId}-${toId}`}
                    x1={a.mapCoords.x}
                    y1={a.mapCoords.y}
                    x2={b.mapCoords.x}
                    y2={b.mapCoords.y}
                    stroke={bothUnlocked ? '#67e8f9' : '#64748b'}
                    strokeOpacity={bothUnlocked ? 0.9 : 0.45}
                    strokeWidth={bothUnlocked ? 0.9 : 0.6}
                    strokeDasharray={bothUnlocked ? '1.8 1.2' : '1.4 1.6'}
                  />
                );
              })}
            </svg>

            {DESTINATIONS.map((dest) => {
              const unlocked = village.unlockedDestinations.includes(dest.id);
              const activeRoute = village.selectedDestination === dest.id;
              const isFocused = focusedDest.id === dest.id;

              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setFocusedId(dest.id)}
                  style={{
                    left: `${dest.mapCoords.x}%`,
                    top: `${dest.mapCoords.y}%`,
                  }}
                  aria-label={`${dest.name}${unlocked ? '' : ` (Locked, ${dest.cost} coins)`}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span
                    className={`h-9 w-9 sm:h-10 sm:w-10 rounded-2xl flex items-center justify-center border transition-transform ${
                      isFocused ? 'scale-115' : 'group-hover:scale-105'
                    } ${
                      activeRoute
                        ? 'bg-[#22d3ee] border-white text-[#041c32] shadow-[0_0_20px_rgba(34,211,238,0.9)]'
                        : unlocked
                          ? 'bg-[#103960]/95 border-[#67e8f9]/85 text-[#ecfeff] shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                          : 'bg-[#071930]/92 border-[#94a3b8]/45 text-[#94a3b8]'
                    }`}
                  >
                    {activeRoute ? (
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                    ) : unlocked ? (
                      <Check className="w-4 h-4 text-[#6ee7b7]" aria-hidden="true" />
                    ) : (
                      <IceLockIcon className="w-4 h-4 text-[#7dd3fc]" />
                    )}
                  </span>
                  <span
                    className={`mt-1 px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-display font-bold whitespace-nowrap shadow ${
                      isFocused
                        ? 'bg-[#ecfeff] text-[#041c32]'
                        : unlocked
                          ? 'bg-[#071a30]/92 border border-[#67e8f9]/40 text-[#e0f2fe]'
                          : 'bg-[#071a30]/85 border border-white/15 text-[#94a3b8]'
                    }`}
                  >
                    {dest.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 crystal-panel crystal-bevel p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <DestinationVisualPreview dest={focusedDest} unlocked={isUnlocked} />

            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#67e8f9] font-semibold">
                  {focusedDest.regionLabel}
                </span>
                {isSelected ? (
                  <span className="text-[#67e8f9] font-bold">Active Destination</span>
                ) : isUnlocked ? (
                  <span className="text-[#6ee7b7] font-bold">Unlocked</span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#fcd34d]">
                    <FishCoinIcon className="w-3.5 h-3.5" />
                    <span>{focusedDest.cost} Fish Coins</span>
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-extrabold text-white mt-1">
                {focusedDest.name}
              </h3>

              <p className="mt-2 text-sm text-[#cbd5e1] leading-relaxed">
                {focusedDest.description}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {isUnlocked ? (
              <>
                <button
                  type="button"
                  onClick={() => onPlayDestination(focusedDest.id)}
                  className="h-12 w-full crystal-btn-primary crystal-bevel inline-flex items-center justify-center gap-2 font-display font-extrabold text-sm tracking-wide whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>PLAY {focusedDest.name.toUpperCase()}</span>
                </button>
                {!isSelected && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectDestination(focusedDest.id)) {
                        showToast(`Selected ${focusedDest.name}`);
                      }
                    }}
                    className="h-10 w-full rounded-2xl crystal-btn text-xs font-semibold text-[#e0f2fe] whitespace-nowrap cursor-pointer"
                  >
                    Set as Active Destination
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                disabled={village.fishBank < focusedDest.cost}
                onClick={() => handleRequestUnlock(focusedDest)}
                className={`h-12 w-full crystal-bevel inline-flex items-center justify-center gap-2 font-display font-extrabold text-sm whitespace-nowrap ${
                  village.fishBank >= focusedDest.cost
                    ? 'crystal-btn-amber cursor-pointer'
                    : 'bg-slate-800/80 border border-white/10 text-slate-400 cursor-not-allowed'
                }`}
              >
                <FishCoinIcon className="w-4 h-4" />
                <span>
                  {village.fishBank >= focusedDest.cost
                    ? `Unlock Destination · ${focusedDest.cost}`
                    : `Need ${focusedDest.cost - village.fishBank} more Fish`}
                </span>
              </button>
            )}
          </div>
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
