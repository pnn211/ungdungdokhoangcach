import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TriangleCanvas } from './components/TriangleCanvas';
import { AngleInputPanel } from './components/AngleInputPanel';
import { ResultMetrics } from './components/ResultMetrics';
import { MeasurementHistory } from './components/MeasurementHistory';
import { ProductIntroView, IntroSubTab } from './components/ProductIntroView';
import { OperatingPrincipleView } from './components/OperatingPrincipleView';
import { LiquidSegmentedControl, LiquidTransitionPanel } from './components/LiquidControls';
import { calculateTriangle } from './utils/trigonometry';
import { MeasurementRecord, ViewMode } from './types/trigonometry';
import { Compass, BookOpen, SlidersHorizontal } from 'lucide-react';

export type MainTab = 'intro' | 'principle' | 'features';

const TAB_ORDER: MainTab[] = ['intro', 'principle', 'features'];

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return (
        localStorage.getItem('theme') === 'dark' ||
        (!localStorage.getItem('theme') &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
      );
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  // Main 3-tab workspace navigation (default: Product Introduction)
  const [activeMainTab, setActiveMainTab] = useState<MainTab>('intro');
  const [introSubTab, setIntroSubTab] = useState<IntroSubTab>('content');
  const [tabDirection, setTabDirection] = useState<'forward' | 'backward'>('forward');
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);

  const switchMainTab = (nextTab: MainTab) => {
    if (nextTab === activeMainTab) return;
    setTabDirection(
      TAB_ORDER.indexOf(nextTab) > TAB_ORDER.indexOf(activeMainTab) ? 'forward' : 'backward'
    );
    setTabSwitchCount((c) => c + 1);
    setActiveMainTab(nextTab);
  };

  // Core Triangle Input State (Baseline 0.885m fixed by default as requested)
  const [baseline, setBaseline] = useState<number>(0.885);
  const [angleA, setAngleA] = useState<number>(72.5);
  const [angleB, setAngleB] = useState<number>(78.0);
  const [viewMode, setViewMode] = useState<ViewMode>('survey');

  // Measurement History State (Persisted in localStorage)
  const [history, setHistory] = useState<MeasurementRecord[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('sintriangulate_history');
        if (saved) return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('sintriangulate_history', JSON.stringify(history));
    } catch (e) {
      console.error(e);
    }
  }, [history]);

  // Real-time calculation based on Law of Sines
  const result = calculateTriangle({ baseline, angleA, angleB });

  const handleReset = () => {
    setBaseline(0.885);
    setAngleA(72.5);
    setAngleB(78.0);
  };

  const handleQuickSwap = () => {
    const temp = angleA;
    setAngleA(angleB);
    setAngleB(temp);
  };

  const handleSaveRecord = (name: string) => {
    if (!result.isValid) return;
    const newRecord: MeasurementRecord = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name,
      timestamp: Date.now(),
      baseline: result.baseline,
      angleA: result.angleA,
      angleB: result.angleB,
      distanceAC: result.distanceAC,
      distanceBC: result.distanceBC,
      perpendicularHeight: result.perpendicularHeight,
      medianMC: result.medians.mc,
    };
    setHistory((prev) => [newRecord, ...prev.slice(0, 19)]);
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadRecord = (record: MeasurementRecord) => {
    setBaseline(record.baseline);
    setAngleA(record.angleA);
    setAngleB(record.angleB);
    switchMainTab('features');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleNavigateSection = (
    tab: MainTab,
    sectionId?: string,
    targetIntroSubTab?: IntroSubTab
  ) => {
    if (targetIntroSubTab) {
      setIntroSubTab(targetIntroSubTab);
    }
    switchMainTab(tab);
    setTimeout(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-100/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans">
      {/* Clean Top Header */}
      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onReset={handleReset}
      />

      {/* Main Container */}
      <main className="flex-1 min-w-0 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Top 3-Tab Liquid Glass Segmented Switcher */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <LiquidSegmentedControl
            ariaLabel="Phân khu chức năng"
            value={activeMainTab}
            onChange={switchMainTab}
            size="md"
            className="w-full lg:w-auto lg:min-w-[660px]"
            options={[
              {
                value: 'intro',
                label: 'Giới thiệu sản phẩm',
                icon: <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 hidden sm:block" />,
              },
              {
                value: 'principle',
                label: 'Nguyên lý hoạt động',
                icon: <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 hidden sm:block" />,
              },
              {
                value: 'features',
                label: 'Tính năng sản phẩm',
                icon: <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 hidden sm:block" />,
              },
            ]}
          />
        </div>

        {/* Liquid Glass Tab Content Transition Wrapper */}
        <LiquidTransitionPanel
          activeKey={activeMainTab}
          direction={tabDirection}
          switchCount={tabSwitchCount}
          sheenHeightClass="h-64"
        >
          {activeMainTab === 'intro' && (
            <ProductIntroView
              baseline={baseline}
              result={result}
              activeSubTab={introSubTab}
              onChangeSubTab={setIntroSubTab}
              onOpenFeatures={() => handleNavigateSection('features', 'inputs')}
              onOpenPrinciple={() => handleNavigateSection('principle', 'principle-page')}
            />
          )}

          {activeMainTab === 'principle' && (
            <OperatingPrincipleView
              baseline={baseline}
              onOpenFeatures={() => handleNavigateSection('features', 'inputs')}
              onOpenFormulas={() => handleNavigateSection('intro', 'intro-subtabs', 'formulas')}
            />
          )}

          {activeMainTab === 'features' && (
            <div className="space-y-8">
              {/* Section 1: Manual Angle Inputs & Baseline Setting */}
              <section id="inputs">
                <AngleInputPanel
                  angleA={angleA}
                  angleB={angleB}
                  baseline={baseline}
                  onChangeAngleA={setAngleA}
                  onChangeAngleB={setAngleB}
                  onChangeBaseline={setBaseline}
                  onQuickSwap={handleQuickSwap}
                />
              </section>

              {/* Section 2: Results & Metrics */}
              <section id="results" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Kết quả Tính toán Cự ly
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Số liệu chính xác theo đơn vị mét &amp; km
                  </span>
                </div>

                <ResultMetrics
                  result={result}
                  onSaveRecord={() =>
                    handleSaveRecord(`Mục tiêu (${angleA.toFixed(1)}° / ${angleB.toFixed(1)}°)`)
                  }
                />
              </section>

              {/* Section 3: Interactive Visualizer Canvas (right before Measurement History) */}
              <section id="visualizer" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Mô hình Tam giác Trực quan Tương tác
                  </h1>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Tọa độ &amp; tỷ lệ tự động thích ứng với cự ly
                  </span>
                </div>

                <TriangleCanvas
                  result={result}
                  onChangeAngles={(newA, newB) => {
                    setAngleA(newA);
                    setAngleB(newB);
                  }}
                  viewMode={viewMode}
                  onToggleViewMode={setViewMode}
                />
              </section>

              {/* Section 4: Measurement History & Storage */}
              <section>
                <MeasurementHistory
                  currentResult={result}
                  history={history}
                  onSaveRecord={handleSaveRecord}
                  onDeleteRecord={handleDeleteRecord}
                  onLoadRecord={handleLoadRecord}
                  onClearHistory={handleClearHistory}
                />
              </section>
            </div>
          )}
        </LiquidTransitionPanel>
      </main>

      {/* Clean Footer with School Logo, Group & Instructor Credits */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-5 text-xs text-slate-600 dark:text-slate-300 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo-ltk.png"
              alt="Logo Trường THPT Lý Thường Kiệt"
              className="w-10 h-10 rounded-full object-contain shrink-0"
            />
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-bold text-slate-800 dark:text-slate-100">Trường THPT Lý Thường Kiệt</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">Nhóm 4 - 10C09</span>
            </div>
          </div>
          <div className="font-medium text-slate-600 dark:text-slate-300 pl-13 sm:pl-0">
            GV Hướng dẫn: <span className="font-semibold text-slate-800 dark:text-slate-100">Nguyễn Minh Hải</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
