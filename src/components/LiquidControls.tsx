import React, { useEffect, useRef, useState } from 'react';

export interface LiquidOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface LiquidSegmentedControlProps<T extends string> {
  options: LiquidOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function LiquidSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'sm',
  className = '',
}: LiquidSegmentedControlProps<T>) {
  const [switchCount, setSwitchCount] = useState(0);
  const prevValueRef = useRef(value);

  useEffect(() => {
    if (prevValueRef.current !== value) {
      prevValueRef.current = value;
      setSwitchCount((c) => c + 1);
    }
  }, [value]);

  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const count = Math.max(1, options.length);

  const trackSizing =
    size === 'md'
      ? 'p-1 sm:p-1.5 rounded-2xl'
      : 'p-1 rounded-xl';
  const btnSizing =
    size === 'md'
      ? 'px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm gap-1.5 sm:gap-2'
      : 'px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs gap-1.5';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative ${trackSizing} border border-white/75 dark:border-white/15 bg-white/60 dark:bg-slate-900/55 backdrop-blur-xl shadow-[0_8px_28px_rgba(14,165,233,0.10),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.40),inset_0_1px_1px_rgba(255,255,255,0.10)] ${className}`}
    >
      <div
        className="relative grid w-full"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        {/* Sliding Liquid Glass Capsule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)]"
          style={{
            width: `${100 / count}%`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        >
          <div
            key={`seg-pill-${switchCount}`}
            className={`w-full h-full ${
              size === 'md' ? 'rounded-xl' : 'rounded-lg'
            } bg-gradient-to-br from-sky-500/90 via-sky-600/88 to-cyan-600/90 backdrop-blur-md border border-white/50 dark:border-sky-300/35 shadow-[0_5px_18px_-2px_rgba(2,132,199,0.42),inset_0_1.5px_1px_rgba(255,255,255,0.55),inset_0_-2px_6px_rgba(12,74,110,0.26)] relative overflow-hidden ${
              switchCount > 0 ? 'animate-liquid-pill' : ''
            }`}
          >
            <span className="absolute inset-x-2 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/35 to-transparent pointer-events-none" />
          </div>
        </div>

        {options.map((opt) => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                if (opt.value !== value) onChange(opt.value);
              }}
              className={`relative z-10 flex items-center justify-center text-center ${btnSizing} font-semibold leading-tight transition-colors duration-300 whitespace-normal sm:whitespace-nowrap min-w-0 cursor-pointer ${
                isActive
                  ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.icon}
              <span className="text-balance">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface LiquidToggleButtonProps {
  active: boolean;
  onClick: () => void;
  title?: string;
  tone?: 'sky' | 'teal' | 'emerald' | 'amber';
  className?: string;
  children: React.ReactNode;
}

const TONE_STYLES: Record<NonNullable<LiquidToggleButtonProps['tone']>, string> = {
  sky: 'bg-gradient-to-br from-sky-500/88 via-sky-600/86 to-cyan-600/88 text-white border-white/50 dark:border-sky-300/35 shadow-[0_4px_14px_-2px_rgba(2,132,199,0.40),inset_0_1.5px_1px_rgba(255,255,255,0.5)]',
  teal: 'bg-gradient-to-br from-teal-500/88 via-teal-600/86 to-emerald-600/88 text-white border-white/50 dark:border-teal-300/35 shadow-[0_4px_14px_-2px_rgba(13,148,136,0.40),inset_0_1.5px_1px_rgba(255,255,255,0.5)]',
  emerald:
    'bg-gradient-to-br from-emerald-500/88 via-emerald-600/86 to-teal-600/88 text-white border-white/50 dark:border-emerald-300/35 shadow-[0_4px_14px_-2px_rgba(16,185,129,0.40),inset_0_1.5px_1px_rgba(255,255,255,0.5)]',
  amber:
    'bg-gradient-to-br from-amber-500/90 via-amber-600/88 to-orange-500/88 text-white border-white/55 dark:border-amber-300/35 shadow-[0_4px_14px_-2px_rgba(245,158,11,0.40),inset_0_1.5px_1px_rgba(255,255,255,0.5)]',
};

export const LiquidToggleButton: React.FC<LiquidToggleButtonProps> = ({
  active,
  onClick,
  title,
  tone = 'sky',
  className = '',
  children,
}) => {
  const [pulseCount, setPulseCount] = useState(0);

  const handleClick = () => {
    setPulseCount((c) => c + 1);
    onClick();
  };

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={handleClick}
      title={title}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border backdrop-blur-md text-xs font-semibold transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
        active
          ? TONE_STYLES[tone]
          : 'bg-white/55 dark:bg-slate-800/55 border-white/75 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-white/85 dark:hover:bg-slate-800/85 hover:text-slate-900 dark:hover:text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)] dark:shadow-none'
      } ${className}`}
    >
      {/* Top liquid glass specular sheen */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-1.5 top-0.5 h-1/2 rounded-full bg-gradient-to-b ${
          active ? 'from-white/35' : 'from-white/55 dark:from-white/10'
        } to-transparent`}
      />

      {/* Ripple sheen sweep on toggle click */}
      {pulseCount > 0 && (
        <span
          key={`toggle-sweep-${pulseCount}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
        >
          <span className="block w-1/2 h-full bg-gradient-to-r from-transparent via-white/45 to-transparent animate-liquid-sweep" />
        </span>
      )}

      <span
        key={`toggle-content-${pulseCount}`}
        className={`relative z-10 inline-flex items-center gap-1.5 ${
          pulseCount > 0 ? 'animate-liquid-thumb' : ''
        }`}
      >
        {children}
      </span>
    </button>
  );
};

interface LiquidTransitionPanelProps {
  activeKey: string;
  direction: 'forward' | 'backward';
  switchCount: number;
  sheenHeightClass?: string;
  children: React.ReactNode;
}

export const LiquidTransitionPanel: React.FC<LiquidTransitionPanelProps> = ({
  activeKey,
  direction,
  switchCount,
  sheenHeightClass = 'h-48',
  children,
}) => {
  return (
    <div className="relative">
      {switchCount > 0 && (
        <div
          key={`panel-sweep-${switchCount}`}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 -top-1 ${sheenHeightClass} overflow-hidden rounded-2xl z-20`}
        >
          <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 dark:via-sky-300/18 to-transparent backdrop-blur-[2px] animate-liquid-sweep" />
        </div>
      )}

      <div
        key={activeKey}
        className={
          switchCount === 0
            ? ''
            : direction === 'forward'
              ? 'animate-liquid-enter-right'
              : 'animate-liquid-enter-left'
        }
      >
        {children}
      </div>
    </div>
  );
};
