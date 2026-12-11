import { Check, X } from 'lucide-react';
import { FishCoinIcon, SnowflakeCrestIcon } from './CrystalIcons';

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const SNOWFLAKES: SnowflakeSpec[] = [
  { id: 1, left: '5%', size: 11, duration: '11.5s', delay: '-2s', opacity: 0.6 },
  { id: 2, left: '13%', size: 7, duration: '15s', delay: '-7s', opacity: 0.42 },
  { id: 3, left: '22%', size: 12, duration: '13s', delay: '-4s', opacity: 0.56 },
  { id: 4, left: '34%', size: 6, duration: '16.5s', delay: '-10s', opacity: 0.38 },
  { id: 5, left: '47%', size: 9, duration: '13.5s', delay: '-1s', opacity: 0.48 },
  { id: 6, left: '61%', size: 11, duration: '11s', delay: '-6s', opacity: 0.58 },
  { id: 7, left: '74%', size: 8, duration: '15.5s', delay: '-9s', opacity: 0.44 },
  { id: 8, left: '84%', size: 12, duration: '12.5s', delay: '-3s', opacity: 0.54 },
  { id: 9, left: '93%', size: 7, duration: '14s', delay: '-8s', opacity: 0.4 },
];

const MOTES = [
  { id: 1, left: '9%', top: '24%', size: 5, duration: '4.6s', delay: '-1.1s' },
  { id: 2, left: '26%', top: '66%', size: 4, duration: '5.4s', delay: '-2.3s' },
  { id: 3, left: '72%', top: '22%', size: 6, duration: '4.9s', delay: '-0.7s' },
  { id: 4, left: '88%', top: '64%', size: 5, duration: '5.8s', delay: '-3.1s' },
  { id: 5, left: '53%', top: '12%', size: 4, duration: '6.2s', delay: '-2.0s' },
  { id: 6, left: '18%', top: '82%', size: 5, duration: '5.1s', delay: '-1.8s' },
];

export function IceCrystalParticles() {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden="true">
      {SNOWFLAKES.map((flake) => (
        <div
          key={flake.id}
          className="absolute -top-6 text-[#bae6fd] animate-crystal-fall"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            opacity: flake.opacity,
          }}
        >
          <SnowflakeCrestIcon className="w-full h-full drop-shadow-[0_0_6px_rgba(103,232,249,0.75)]" />
        </div>
      ))}
      {MOTES.map((mote) => (
        <div
          key={mote.id}
          className="absolute rotate-45 bg-[#a5f3fc] animate-crystal-mote shadow-[0_0_12px_rgba(34,211,238,0.9)]"
          style={{
            left: mote.left,
            top: mote.top,
            width: mote.size,
            height: mote.size,
            animationDuration: mote.duration,
            animationDelay: mote.delay,
          }}
        />
      ))}
    </div>
  );
}

export function FishCoinBadge({
  balance,
  compact = false,
}: {
  balance: number;
  compact?: boolean;
}) {
  return (
    <div
      className={`crystal-panel crystal-bevel inline-flex items-center gap-2.5 ${
        compact ? 'px-4 py-2' : 'px-4.5 py-2.5'
      }`}
    >
      <FishCoinIcon className="w-5 h-5 shrink-0" />
      <div className="leading-tight">
        {!compact && (
          <div className="text-[10px] font-semibold tracking-wider text-[#67e8f9]">
            Fish Coins
          </div>
        )}
        <div className="font-mono-tabular text-sm sm:text-base font-bold text-[#fef3c7]">
          {balance.toLocaleString()}
        </div>
      </div>
    </div>
  );
}

export interface PurchaseConfirmationTarget {
  category: string;
  name: string;
  description: string;
  cost: number;
  onConfirm: () => boolean;
}

export function ConfirmPurchaseModal({
  target,
  balance,
  busy,
  onCancel,
  onConfirm,
}: {
  target: PurchaseConfirmationTarget;
  balance: number;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const remaining = balance - target.cost;
  const canAfford = remaining >= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030f20]/82"
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-confirm-title"
    >
      <div className="w-full max-w-md crystal-panel crystal-bevel p-6 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-wide text-[#67e8f9]">
              Confirm Unlock · {target.category}
            </div>
            <h3 id="purchase-confirm-title" className="font-display text-xl sm:text-2xl font-bold mt-1">
              {target.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel purchase"
            className="h-9 w-9 flex items-center justify-center rounded-xl crystal-btn text-[#bae6fd] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-2.5 text-sm text-[#cbd5e1] leading-relaxed">{target.description}</p>

        <div className="mt-4 crystal-subcard rounded-2xl p-4 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#94a3b8]">Current Balance</span>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-[#fef3c7]">
              <FishCoinIcon className="w-4 h-4" />
              <span>{balance.toLocaleString()}</span>
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#94a3b8]">Unlock Price</span>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular font-bold text-[#fcd34d]">
              <FishCoinIcon className="w-4 h-4" />
              <span>-{target.cost.toLocaleString()}</span>
            </span>
          </div>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
            <span className="text-[#bae6fd] font-medium">Balance After Unlock</span>
            <span
              className={`font-mono-tabular font-bold ${
                canAfford ? 'text-[#6ee7b7]' : 'text-[#fda4af]'
              }`}
            >
              {canAfford ? remaining.toLocaleString() : 'Insufficient Coins'}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 rounded-2xl crystal-btn text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canAfford || busy}
            onClick={onConfirm}
            className={`h-11 rounded-2xl inline-flex items-center justify-center gap-2 font-display font-bold text-sm whitespace-nowrap ${
              canAfford && !busy
                ? 'crystal-btn-amber cursor-pointer'
                : 'bg-slate-800/80 border border-white/10 text-slate-500 cursor-not-allowed'
            }`}
          >
            <FishCoinIcon className="w-4 h-4" />
            <span>{busy ? 'Unlocking...' : `Unlock · ${target.cost}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function PurchaseSuccessToast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <div className="crystal-subcard-active crystal-bevel px-5 py-2.5 inline-flex items-center gap-2 text-sm font-semibold text-[#ecfeff] shadow-xl">
        <span className="h-5 w-5 rounded-lg bg-[#34d399]/25 text-[#6ee7b7] flex items-center justify-center">
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span>{message}</span>
      </div>
    </div>
  );
}
