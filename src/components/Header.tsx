import React, { useState } from 'react';
import { Moon, Sun, RotateCcw } from 'lucide-react';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDark,
  onToggleTheme,
  onReset,
}) => {
  const [themeAnimKey, setThemeAnimKey] = useState(0);

  const handleToggleTheme = () => {
    setThemeAnimKey((k) => k + 1);
    onToggleTheme();
  };

  return (
    <header className="flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 transition-colors">
      {/* Left Zone: School logo + School & Group title */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <img
          src="/assets/logo-ltk.png"
          alt="Logo Trường THPT Lý Thường Kiệt"
          referrerPolicy="no-referrer"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-contain shrink-0"
        />
        <div className="min-w-0 leading-tight">
          <div className="text-[15px] sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
            Trường THPT Lý Thường Kiệt
          </div>
          <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 truncate">
            Nhóm 4 - 10C09
          </div>
        </div>
      </div>

      {/* Right Zone: Reset & Light/Dark Theme Switch */}
      <div className="flex items-center gap-1 sm:gap-3 shrink-0">
        <button
          onClick={onReset}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          title="Đặt lại thông số mặc định"
          aria-label="Đặt lại mặc định"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          onClick={handleToggleTheme}
          title={isDark ? 'Chuyển sang Giao diện Sáng' : 'Chuyển sang Giao diện Tối'}
          aria-label={isDark ? 'Chuyển sang Giao diện Sáng' : 'Chuyển sang Giao diện Tối'}
          className={`relative inline-flex items-center w-[60px] h-8 p-1 rounded-full border backdrop-blur-xl transition-all duration-500 cursor-pointer shrink-0 overflow-hidden ${
            isDark
              ? 'bg-gradient-to-r from-slate-800/90 via-indigo-950/85 to-sky-950/85 border-white/20 shadow-[inset_0_1px_3px_rgba(0,0,0,0.65),0_4px_14px_rgba(56,189,248,0.18)]'
              : 'bg-gradient-to-r from-sky-100/90 via-white/80 to-amber-100/80 border-white/85 shadow-[inset_0_1px_3px_rgba(14,165,233,0.16),0_4px_14px_rgba(14,165,233,0.14)]'
          }`}
        >
          {/* Inner glass specular rim */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-0.5 h-2 rounded-full bg-gradient-to-b from-white/55 to-transparent dark:from-white/15"
          />

          {/* Subtle background state icons */}
          <span aria-hidden="true" className="w-full flex items-center justify-between px-1.5 pointer-events-none">
            <Sun
              className={`w-3.5 h-3.5 transition-opacity duration-300 ${
                isDark ? 'text-slate-400/50 opacity-60' : 'opacity-0'
              }`}
            />
            <Moon
              className={`w-3.5 h-3.5 transition-opacity duration-300 ${
                isDark ? 'opacity-0' : 'text-slate-400/70 opacity-70'
              }`}
            />
          </span>

          {/* Sliding Liquid Glass Thumb */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1 top-1 w-6 h-6 transition-transform duration-500 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
              isDark ? 'translate-x-[28px]' : 'translate-x-0'
            }`}
          >
            <span
              key={`thumb-${themeAnimKey}`}
              className={`relative flex items-center justify-center w-full h-full rounded-full backdrop-blur-md border transition-colors duration-300 overflow-hidden ${
                themeAnimKey > 0 ? 'animate-liquid-thumb' : ''
              } ${
                isDark
                  ? 'bg-gradient-to-br from-sky-400/90 via-indigo-500/85 to-cyan-500/90 border-sky-200/50 shadow-[0_3px_12px_rgba(56,189,248,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.6)]'
                  : 'bg-gradient-to-br from-amber-300/95 via-amber-400/90 to-orange-400/90 border-white/80 shadow-[0_3px_10px_rgba(245,158,11,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.85)]'
              }`}
            >
              <span className="absolute inset-x-1 top-0.5 h-2.5 rounded-full bg-gradient-to-b from-white/65 to-transparent pointer-events-none" />
              {isDark ? (
                <Moon className="relative z-10 w-3.5 h-3.5 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]" />
              ) : (
                <Sun className="relative z-10 w-3.5 h-3.5 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]" />
              )}
            </span>
          </span>
        </button>
      </div>
    </header>
  );
};
