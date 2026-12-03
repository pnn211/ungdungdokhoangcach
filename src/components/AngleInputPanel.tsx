import React, { useState } from 'react';
import { degToDms, dmsToDeg } from '../utils/trigonometry';
import { Lock, Unlock, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { LiquidSegmentedControl, LiquidToggleButton, LiquidTransitionPanel } from './LiquidControls';

interface AngleInputPanelProps {
  angleA: number;
  angleB: number;
  baseline: number;
  onChangeAngleA: (angle: number) => void;
  onChangeAngleB: (angle: number) => void;
  onChangeBaseline: (baseline: number) => void;
  onQuickSwap: () => void;
}

export const AngleInputPanel: React.FC<AngleInputPanelProps> = ({
  angleA,
  angleB,
  baseline,
  onChangeAngleA,
  onChangeAngleB,
  onChangeBaseline,
  onQuickSwap,
}) => {
  const [inputMode, setInputMode] = useState<'decimal' | 'dms'>('decimal');
  const [modeSwitchCount, setModeSwitchCount] = useState(0);
  const [modeDirection, setModeDirection] = useState<'forward' | 'backward'>('forward');
  const [isBaselineLocked, setIsBaselineLocked] = useState<boolean>(true);

  const handleSelectInputMode = (nextMode: 'decimal' | 'dms') => {
    if (nextMode === inputMode) return;
    setModeDirection(nextMode === 'dms' ? 'forward' : 'backward');
    setModeSwitchCount((c) => c + 1);
    setInputMode(nextMode);
  };

  // DMS local representations
  const dmsA = degToDms(angleA);
  const dmsB = degToDms(angleB);

  const angleC = Math.max(0, 180 - (angleA + angleB));
  const isValid = angleA > 0 && angleB > 0 && angleA + angleB < 180;

  const handleDmsChangeA = (part: 'degrees' | 'minutes' | 'seconds', val: number) => {
    const updated = { ...dmsA, [part]: Math.max(0, val) };
    const deg = dmsToDeg(updated);
    onChangeAngleA(Math.min(179, Math.max(0.1, deg)));
  };

  const handleDmsChangeB = (part: 'degrees' | 'minutes' | 'seconds', val: number) => {
    const updated = { ...dmsB, [part]: Math.max(0, val) };
    const deg = dmsToDeg(updated);
    onChangeAngleB(Math.min(179, Math.max(0.1, deg)));
  };

  const adjustAngle = (setter: (v: number) => void, current: number, delta: number) => {
    const next = Math.max(1, Math.min(178, parseFloat((current + delta).toFixed(2))));
    setter(next);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-colors space-y-6">
      {/* Header of control panel */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Thiết lập Tham số Đo đạc</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cạnh đáy chuẩn 0,885m tại hai đầu đo và nhập 2 góc ngắm thủ công
          </p>
        </div>

        {/* Format toggle: Decimal vs DMS (Liquid Glass) */}
        <LiquidSegmentedControl
          ariaLabel="Định dạng nhập góc"
          value={inputMode}
          onChange={handleSelectInputMode}
          className="w-full sm:w-auto"
          options={[
            { value: 'decimal', label: 'Thập phân (Độ °)' },
            { value: 'dms', label: 'Độ · Phút · Giây (DMS)' },
          ]}
        />
      </div>

      {/* Baseline (Cạnh đáy chuẩn 1m) */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">
            AB
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">Cạnh đáy chuẩn (c)</span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                0,885 mét (Mặc định)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Khoảng cách vật lý giữa Đầu A và Đầu B
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="number"
              step="0.001"
              min="0.1"
              max="100"
              disabled={isBaselineLocked}
              value={baseline}
              onChange={(e) => onChangeBaseline(parseFloat(e.target.value) || 0.885)}
              className={`w-28 text-right font-mono font-bold text-sm pr-8 pl-3 py-1.5 rounded-lg border ${
                isBaselineLocked
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                  : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-sky-500 ring-2 ring-sky-500/20'
              }`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
              m
            </span>
          </div>

          <LiquidToggleButton
            active={isBaselineLocked}
            onClick={() => {
              if (!isBaselineLocked) onChangeBaseline(0.885);
              setIsBaselineLocked(!isBaselineLocked);
            }}
            tone="emerald"
            title={isBaselineLocked ? 'Mở khóa để đổi chiều dài đáy khác' : 'Khóa lại về chuẩn 0,885m'}
          >
            {isBaselineLocked ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Khóa 0,885m</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5 text-amber-500" />
                <span>Mở khóa</span>
              </>
            )}
          </LiquidToggleButton>
        </div>
      </div>

      {/* Two Angle Input Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Angle A Card (Trạm A) */}
        <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/40 dark:bg-sky-950/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-sky-600 text-white font-bold text-xs flex items-center justify-center">
                A
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Góc ngắm tại Đầu A (α)</h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Góc ∠CAB nhìn sang mục tiêu C</span>
              </div>
            </div>
            <span className="font-mono font-bold text-lg text-sky-600 dark:text-sky-400 tabular-nums">
              {angleA.toFixed(2)}°
            </span>
          </div>

          <LiquidTransitionPanel
            activeKey={`angleA-${inputMode}`}
            direction={modeDirection}
            switchCount={modeSwitchCount}
            sheenHeightClass="h-28"
          >
          {inputMode === 'decimal' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="179"
                  value={angleA}
                  onChange={(e) => onChangeAngleA(parseFloat(e.target.value) || 0)}
                  className="w-full font-mono text-sm font-semibold px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Nhập góc A (độ)"
                />
                <span className="text-sm font-bold text-slate-400">°</span>
              </div>

              {/* Slider */}
              <input
                type="range"
                min="1"
                max="175"
                step="0.1"
                value={angleA}
                onChange={(e) => onChangeAngleA(parseFloat(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none"
              />

              {/* Step buttons */}
              <div className="flex items-center justify-between gap-1 text-xs">
                <button
                  onClick={() => adjustAngle(onChangeAngleA, angleA, -1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  -1°
                </button>
                <button
                  onClick={() => adjustAngle(onChangeAngleA, angleA, -0.1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  -0.1°
                </button>
                <button
                  onClick={() => adjustAngle(onChangeAngleA, angleA, 0.1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  +0.1°
                </button>
                <button
                  onClick={() => adjustAngle(onChangeAngleA, angleA, 1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  +1°
                </button>
              </div>
            </div>
          ) : (
            /* DMS Mode */
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Độ (°)</label>
                <input
                  type="number"
                  min="0"
                  max="179"
                  value={dmsA.degrees}
                  onChange={(e) => handleDmsChangeA('degrees', parseInt(e.target.value) || 0)}
                  className="w-full font-mono text-sm px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Phút (')</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={dmsA.minutes}
                  onChange={(e) => handleDmsChangeA('minutes', parseInt(e.target.value) || 0)}
                  className="w-full font-mono text-sm px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Giây (")</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="59.9"
                  value={dmsA.seconds}
                  onChange={(e) => handleDmsChangeA('seconds', parseFloat(e.target.value) || 0)}
                  className="w-full font-mono text-sm px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}
          </LiquidTransitionPanel>
        </div>

        {/* Angle B Card (Trạm B) */}
        <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-500 text-white font-bold text-xs flex items-center justify-center">
                B
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Góc ngắm tại Đầu B (β)</h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Góc ∠CBA nhìn sang mục tiêu C</span>
              </div>
            </div>
            <span className="font-mono font-bold text-lg text-amber-600 dark:text-amber-400 tabular-nums">
              {angleB.toFixed(2)}°
            </span>
          </div>

          <LiquidTransitionPanel
            activeKey={`angleB-${inputMode}`}
            direction={modeDirection}
            switchCount={modeSwitchCount}
            sheenHeightClass="h-28"
          >
          {inputMode === 'decimal' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="179"
                  value={angleB}
                  onChange={(e) => onChangeAngleB(parseFloat(e.target.value) || 0)}
                  className="w-full font-mono text-sm font-semibold px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Nhập góc B (độ)"
                />
                <span className="text-sm font-bold text-slate-400">°</span>
              </div>

              {/* Slider */}
              <input
                type="range"
                min="1"
                max="175"
                step="0.1"
                value={angleB}
                onChange={(e) => onChangeAngleB(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none"
              />

              {/* Step buttons */}
              <div className="flex items-center justify-between gap-1 text-xs">
                <button
                  onClick={() => adjustAngle(onChangeAngleB, angleB, -1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  -1°
                </button>
                <button
                  onClick={() => adjustAngle(onChangeAngleB, angleB, -0.1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  -0.1°
                </button>
                <button
                  onClick={() => adjustAngle(onChangeAngleB, angleB, 0.1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  +0.1°
                </button>
                <button
                  onClick={() => adjustAngle(onChangeAngleB, angleB, 1)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 font-mono text-slate-700 dark:text-slate-300"
                >
                  +1°
                </button>
              </div>
            </div>
          ) : (
            /* DMS Mode */
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Độ (°)</label>
                <input
                  type="number"
                  min="0"
                  max="179"
                  value={dmsB.degrees}
                  onChange={(e) => handleDmsChangeB('degrees', parseInt(e.target.value) || 0)}
                  className="w-full font-mono text-sm px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Phút (')</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={dmsB.minutes}
                  onChange={(e) => handleDmsChangeB('minutes', parseInt(e.target.value) || 0)}
                  className="w-full font-mono text-sm px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Giây (")</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="59.9"
                  value={dmsB.seconds}
                  onChange={(e) => handleDmsChangeB('seconds', parseFloat(e.target.value) || 0)}
                  className="w-full font-mono text-sm px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}
          </LiquidTransitionPanel>
        </div>
      </div>

      {/* Quick Swap & Angle Verification Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={onQuickSwap}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Hoán đổi góc A ↔ B</span>
        </button>

        {/* Validation Status message */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400">Tổng A + B:</span>
            <span className={`font-mono font-bold ${(angleA + angleB) >= 180 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-200'}`}>
              {(angleA + angleB).toFixed(2)}°
            </span>
          </div>

          <span className="text-slate-300 dark:text-slate-700">|</span>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400">Góc mục tiêu C:</span>
            <span className={`font-mono font-bold ${angleC <= 0 ? 'text-rose-600' : 'text-sky-600 dark:text-sky-400'}`}>
              {angleC.toFixed(2)}°
            </span>
          </div>

          <span className="text-slate-300 dark:text-slate-700">|</span>

          {isValid ? (
            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tam giác hợp lệ</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
              <AlertTriangle className="w-4 h-4" />
              <span>Không tạo thành tam giác</span>
            </div>
          )}
        </div>
      </div>

      {!isValid && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Lỗi hình học: </span>
            Hai góc ngắm A ({angleA.toFixed(1)}°) và B ({angleB.toFixed(1)}°) có tổng là {(angleA + angleB).toFixed(1)}° ≥ 180°.
            Để hai tia ngắm hội tụ tại mục tiêu C, tổng hai góc đáy luôn phải nhỏ hơn 180°. Hãy giảm góc A hoặc góc B!
          </div>
        </div>
      )}
    </div>
  );
};
