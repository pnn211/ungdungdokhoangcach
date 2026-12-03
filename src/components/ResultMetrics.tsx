import React from 'react';
import { TriangleResult } from '../types/trigonometry';
import { formatMeters } from '../utils/trigonometry';
import { Target, Compass, ArrowUpRight, Ruler, HelpCircle, Activity } from 'lucide-react';

interface ResultMetricsProps {
  result: TriangleResult;
  onSaveRecord?: () => void;
}

export const ResultMetrics: React.FC<ResultMetricsProps> = ({ result, onSaveRecord }) => {
  if (!result.isValid) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center text-slate-500 dark:text-slate-400">
        <p className="text-sm font-medium">Nhập hai góc hợp lệ (Tổng &lt; 180°) để xem kết quả tính toán khoảng cách.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 3 Primary Measurement Distance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Distance AC (b) */}
        <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-900/60 rounded-2xl p-5 shadow-xs relative overflow-hidden group">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-700 dark:text-sky-400 font-semibold mb-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              Từ Đầu A tới Mục tiêu (AC = b)
            </span>
            <span className="font-mono text-[11px] bg-sky-50 dark:bg-sky-950/80 px-2 py-0.5 rounded border border-sky-200 dark:border-sky-800">
              Góc đối diện B = {result.angleB.toFixed(1)}°
            </span>
          </div>

          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight tabular-nums">
              {result.distanceAC >= 1000 ? (result.distanceAC / 1000).toFixed(3) : result.distanceAC.toFixed(3)}
            </span>
            <span className="text-base font-bold text-slate-500 dark:text-slate-400">
              {result.distanceAC >= 1000 ? 'km' : 'mét'}
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Công thức: <code className="font-mono text-sky-600 dark:text-sky-400">b = (c · sin B) / sin C</code>
          </p>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex justify-between">
            <span>Sai số khi lệch ±0.1°:</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              ±{formatMeters(result.sensitivity.dA, 2)}
            </span>
          </div>
        </div>

        {/* Distance BC (a) */}
        <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-5 shadow-xs relative overflow-hidden group">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-700 dark:text-amber-400 font-semibold mb-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Từ Đầu B tới Mục tiêu (BC = a)
            </span>
            <span className="font-mono text-[11px] bg-amber-50 dark:bg-amber-950/80 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
              Góc đối diện A = {result.angleA.toFixed(1)}°
            </span>
          </div>

          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight tabular-nums">
              {result.distanceBC >= 1000 ? (result.distanceBC / 1000).toFixed(3) : result.distanceBC.toFixed(3)}
            </span>
            <span className="text-base font-bold text-slate-500 dark:text-slate-400">
              {result.distanceBC >= 1000 ? 'km' : 'mét'}
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Công thức: <code className="font-mono text-amber-600 dark:text-amber-400">a = (c · sin A) / sin C</code>
          </p>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex justify-between">
            <span>Sai số khi lệch ±0.1°:</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              ±{formatMeters(result.sensitivity.dB, 2)}
            </span>
          </div>
        </div>

        {/* Perpendicular Distance h (Khoảng cách vuông góc tới đường đáy AB) */}
        <div className="bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900/60 rounded-2xl p-5 shadow-xs relative overflow-hidden group">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-purple-700 dark:text-purple-400 font-semibold mb-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              Khoảng cách Vuông góc (h)
            </span>
            <span className="font-mono text-[11px] bg-purple-50 dark:bg-purple-950/80 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800">
              Đường cao CH ⊥ AB
            </span>
          </div>

          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight tabular-nums">
              {result.perpendicularHeight >= 1000 ? (result.perpendicularHeight / 1000).toFixed(3) : result.perpendicularHeight.toFixed(3)}
            </span>
            <span className="text-base font-bold text-slate-500 dark:text-slate-400">
              {result.perpendicularHeight >= 1000 ? 'km' : 'mét'}
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Cự ly xa nhất thẳng góc với đường mốc đo
          </p>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex justify-between">
            <span>Đo từ trung điểm M:</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              {formatMeters(result.midpointDistance, 2)}
            </span>
          </div>
        </div>
      </div>

      {/* Median from C Row (Khoảng cách từ giao điểm 2 tia laser đến trung điểm thanh ngang) */}
      <div className="bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-900/60 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-300">
            <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
            <span>
              Đường trung tuyến từ đầu C (M<sub className="text-[0.75em]">c</sub>)
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
            Khoảng cách từ giao điểm 2 tia laser đến trung điểm thanh ngang
          </p>
          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Công thức: M<sub className="text-[0.75em]">c</sub> = ½√(2a² + 2b² - c²) · Trung điểm M = ({result.medians.coordM.x.toFixed(3)}m, {result.medians.coordM.y.toFixed(3)}m)
          </p>
        </div>

        <div className="flex items-baseline gap-1.5 shrink-0 sm:pl-6 sm:border-l border-slate-100 dark:border-slate-800">
          <span className="font-mono font-extrabold text-3xl text-teal-700 dark:text-teal-300 tracking-tight tabular-nums">
            {result.medians.mc >= 1000 ? (result.medians.mc / 1000).toFixed(3) : result.medians.mc.toFixed(3)}
          </span>
          <span className="text-base font-bold text-slate-500 dark:text-slate-400">
            {result.medians.mc >= 1000 ? 'km' : 'mét'}
          </span>
        </div>
      </div>

      {/* Secondary Geometry & Surveying Metrics Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-slate-100 dark:divide-slate-800">
          <div className="lg:pr-6">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-2">
              Góc mở tại mục tiêu (∠C)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight tabular-nums">
                {result.angleC.toFixed(2)}°
              </span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block mt-2 font-mono">
              180° - {result.angleA.toFixed(1)}° - {result.angleB.toFixed(1)}°
            </span>
          </div>

          <div className="lg:px-6">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-2">
              Tỷ số Định lý Sin (c / sin C)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight tabular-nums">
                {(result.baseline / result.sinC).toFixed(3)}
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400">m</span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block mt-2">
              = 2R (Đường kính ngoại tiếp)
            </span>
          </div>

          <div className="lg:px-6">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-2">
              Diện tích tam giác (S)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight tabular-nums">
                {result.area >= 1000 ? (result.area / 10000).toFixed(2) : result.area.toFixed(2)}
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                {result.area >= 1000 ? 'ha' : 'm²'}
              </span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block mt-2 font-mono">
              S = ½ · c · h
            </span>
          </div>

          <div className="lg:pl-6">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-2">
              Chu vi tam giác (P)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight tabular-nums">
                {result.perimeter >= 1000 ? (result.perimeter / 1000).toFixed(2) : result.perimeter.toFixed(2)}
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                {result.perimeter >= 1000 ? 'km' : 'mét'}
              </span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block mt-2 font-mono">
              P = a + b + c
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
