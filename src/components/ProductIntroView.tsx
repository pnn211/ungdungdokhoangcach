import React, { useEffect, useState } from 'react';
import { TriangleResult } from '../types/trigonometry';
import { FormulaBreakdown } from './FormulaBreakdown';
import { LiquidSegmentedControl, LiquidTransitionPanel } from './LiquidControls';
import {
  BookOpen,
  ChevronRight,
  Compass,
  ExternalLink,
  Maximize2,
  Minus,
  PlayCircle,
  Plus,
  Ruler,
  X,
} from 'lucide-react';

export type IntroSubTab = 'content' | 'overview' | 'formulas';

interface ProductPhoto {
  id: string;
  src: string;
  caption: string;
}

const YOUTUBE_WATCH_URL = 'https://youtu.be/wB6J0tGnzQM?si=v4aalhmRg_yc1Npb';
const YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/wB6J0tGnzQM?rel=0';

const PRODUCT_PHOTOS: ProductPhoto[] = [
  {
    id: 'overview',
    src: '/assets/aistudio/IMG_1796302261190_1796302262272_9aa7b0f3.jpg',
    caption: 'Toàn cảnh thiết bị thanh chuẩn AB & hai đầu đo Laser',
  },
  {
    id: 'head-a',
    src: '/assets/aistudio/IMG_20261203_195104_6488fc53.jpg',
    caption: 'Cụm đầu đo Laser thứ nhất (thân đen) gắn thước đo góc',
  },
  {
    id: 'head-b',
    src: '/assets/aistudio/IMG_20261203_195104__1__2af89ae8.jpg',
    caption: 'Cụm đầu đo Laser thứ hai (thân bạc) gắn thước đo góc',
  },
];

const GROUP_PHOTO: ProductPhoto = {
  id: 'group-team',
  src: '/assets/aistudio/IMG_1796302967327_1796302969518_51916973.jpg',
  caption: 'Tập thể Nhóm 4 - Lớp 10C09 · Trường THPT Lý Thường Kiệt',
};

interface ProductIntroViewProps {
  baseline: number;
  result: TriangleResult;
  activeSubTab: IntroSubTab;
  onChangeSubTab: (tab: IntroSubTab) => void;
  onOpenFeatures: () => void;
  onOpenPrinciple: () => void;
}

export const ProductIntroView: React.FC<ProductIntroViewProps> = ({
  baseline,
  result,
  activeSubTab,
  onChangeSubTab,
  onOpenFeatures,
  onOpenPrinciple,
}) => {
  const [subTabSwitchCount, setSubTabSwitchCount] = useState(0);
  const [subTabDirection, setSubTabDirection] = useState<'forward' | 'backward'>('forward');
  const [openPart1, setOpenPart1] = useState(false);
  const [openPart2, setOpenPart2] = useState(false);
  const [openPart3, setOpenPart3] = useState(false);

  const [previewPhoto, setPreviewPhoto] = useState<ProductPhoto | null>(null);

  useEffect(() => {
    if (!previewPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewPhoto(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewPhoto]);

  const subTabOrder: IntroSubTab[] = ['content', 'overview', 'formulas'];

  const handleSelectSubTab = (next: IntroSubTab) => {
    if (next === activeSubTab) return;
    setSubTabDirection(
      subTabOrder.indexOf(next) > subTabOrder.indexOf(activeSubTab) ? 'forward' : 'backward'
    );
    setSubTabSwitchCount((c) => c + 1);
    onChangeSubTab(next);
  };

  return (
    <div id="intro-overview" className="space-y-6">
      {/* Reference-Inspired Hero Banner Card (Tech Sky Blue Palette, No People Photos) */}
      <section className="rounded-3xl overflow-hidden shadow-md border border-sky-700/30 dark:border-sky-800/50 bg-gradient-to-br from-sky-800 via-sky-700 to-cyan-800 dark:from-slate-900 dark:via-sky-950 dark:to-cyan-950 text-white relative">
        {/* Subtle geometric laser triangulation artwork (replaces human photos cleanly) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          className="pointer-events-none absolute right-0 top-0 h-full w-64 sm:w-96 opacity-30 sm:opacity-40"
          preserveAspectRatio="xMaxYMid slice"
        >
          <defs>
            <linearGradient id="hero-beam-a" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="hero-beam-b" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <circle cx="290" cy="64" r="56" fill="none" stroke="#7dd3fc" strokeOpacity="0.25" strokeDasharray="4 4" />
          <circle cx="290" cy="64" r="94" fill="none" stroke="#38bdf8" strokeOpacity="0.16" />
          <line x1="175" y1="222" x2="365" y2="222" stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
          <line x1="175" y1="222" x2="290" y2="64" stroke="url(#hero-beam-a)" strokeWidth="2.5" />
          <line x1="365" y1="222" x2="290" y2="64" stroke="url(#hero-beam-b)" strokeWidth="2.5" />
          <line x1="290" y1="64" x2="290" y2="222" stroke="#c084fc" strokeWidth="1.6" strokeDasharray="5 4" />
          <circle cx="175" cy="222" r="6" fill="#38bdf8" stroke="white" strokeWidth="2" />
          <circle cx="365" cy="222" r="6" fill="#f59e0b" stroke="white" strokeWidth="2" />
          <circle cx="290" cy="64" r="8" fill="#ef4444" stroke="white" strokeWidth="2.5" />
        </svg>

        {/* Top visual header area */}
        <div className="relative z-10 pt-5 sm:pt-7 pb-6 px-5 sm:px-8 border-b border-white/15">
          <div className="-ml-5 sm:-ml-8 mb-4 inline-block bg-amber-400 text-slate-950 font-extrabold text-[11px] sm:text-xs tracking-wide px-5 sm:px-8 py-1.5 rounded-r-xl shadow-xs">
            SẢN PHẨM STEM TOÁN 10 · NHÓM 4 - 10C09
          </div>

          <div className="max-w-xl space-y-2">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-balance drop-shadow-xs">
              ĐO KHOẢNG CÁCH TIA LASER
            </h1>
            <p className="text-base sm:text-xl font-bold text-amber-300 tracking-wide">
              ĐỊNH LÝ SIN — ỨNG DỤNG CỨU HỘ MƯA BÃO
            </p>
          </div>
        </div>

        {/* Lower product summary & metadata strip */}
        <div className="relative z-10 px-5 sm:px-8 py-4 sm:py-5 bg-sky-950/25 backdrop-blur-xs space-y-3">
          <p className="text-sm sm:text-base font-bold text-white/95 leading-snug max-w-3xl">
            Sản phẩm đo khoảng cách bằng tia laser khi có vật cản như sông, hồ để tính toán phương án cứu hộ hợp lý khi có mưa bão hoặc lũ lụt.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-sky-100/90">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                <span>3 bước tính Định lý Sin</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium font-mono">
                <Ruler className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Đáy chuẩn {Number(baseline.toFixed(3))}m</span>
              </span>
            </div>

            <span className="font-semibold text-amber-200">
              Toán học 10 · Thực địa
            </span>
          </div>
        </div>
      </section>

      {/* Sub-tabs Bar directly under Banner (Liquid Glass) */}
      <div id="intro-subtabs" className="space-y-5">
        <LiquidSegmentedControl
          ariaLabel="Mục giới thiệu sản phẩm"
          value={activeSubTab}
          onChange={handleSelectSubTab}
          size="md"
          className="w-full"
          options={[
            { value: 'content', label: 'Nội dung' },
            { value: 'overview', label: 'Tổng quan' },
            { value: 'formulas', label: 'Công thức' },
          ]}
        />

        <LiquidTransitionPanel
          activeKey={activeSubTab}
          direction={subTabDirection}
          switchCount={subTabSwitchCount}
          sheenHeightClass="h-44"
        >
          {activeSubTab === 'content' && (
            <div className="space-y-3.5">
              {/* Accordion Part 1 */}
              <div className="rounded-2xl overflow-hidden border border-sky-200/80 dark:border-sky-900/60 bg-white dark:bg-slate-900 shadow-xs transition-colors">
                <button
                  type="button"
                  aria-expanded={openPart1}
                  onClick={() => setOpenPart1((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-600 hover:to-cyan-700 text-white text-left font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
                >
                  <span>PHẦN 1 - BÀI TOÁN THỰC TIỄN &amp; MỤC TIÊU CỨU HỘ</span>
                  <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    {openPart1 ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {openPart1 && (
                  <div className="p-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2.5 leading-relaxed animate-liquid-layer">
                    <p>
                      Khi xảy ra mưa bão, sạt lở hoặc lũ lụt chia cắt giao thông qua sông, hồ, lực lượng cứu hộ cần xác định nhanh khoảng cách từ bờ an toàn tới vị trí người gặp nạn hoặc điểm neo dây mà <strong>không thể kéo thước đo trực tiếp</strong> qua dòng nước xiết.
                    </p>
                    <p>
                      Thiết bị ứng dụng <strong>Định lý Sin</strong> kết hợp hai tia laser ngắm từ bờ gần giúp tính ngay cự ly tới mục tiêu (<code className="font-mono text-sky-600 dark:text-sky-400">AC</code>, <code className="font-mono text-amber-600 dark:text-amber-400">BC</code>), bề rộng vượt sông ngắn nhất (<code className="font-mono text-purple-600 dark:text-purple-400">h</code>) và khoảng cách trung tuyến (<code className="font-mono text-teal-600 dark:text-teal-400">M<sub className="text-[0.75em]">c</sub></code>).
                    </p>
                  </div>
                )}
              </div>

              {/* Accordion Part 2: Structure + 2-4 Product Photo Uploader */}
              <div className="rounded-2xl overflow-hidden border border-sky-200/80 dark:border-sky-900/60 bg-white dark:bg-slate-900 shadow-xs transition-colors">
                <button
                  type="button"
                  aria-expanded={openPart2}
                  onClick={() => setOpenPart2((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-600 hover:to-cyan-700 text-white text-left font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
                >
                  <span>PHẦN 2 - CẤU TẠO HAI ĐẦU ĐO &amp; THÔNG SỐ CHUẨN</span>
                  <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    {openPart2 ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {openPart2 && (
                  <div className="p-5 space-y-5 animate-liquid-layer">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                        <div className="font-bold text-emerald-700 dark:text-emerald-400">Thanh chuẩn AB</div>
                        <div className="font-mono text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {Number(baseline.toFixed(3))} mét
                        </div>
                        <p className="text-slate-500 dark:text-slate-400">
                          Cạnh đáy cố định đặt hoàn toàn bên bờ an toàn.
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                        <div className="font-bold text-sky-700 dark:text-sky-400">Hai đầu ngắm Laser</div>
                        <div className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                          Đầu A (α) · Đầu B (β)
                        </div>
                        <p className="text-slate-500 dark:text-slate-400">
                          Chiếu hội tụ vào mục tiêu C để thu hai góc kề đáy.
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                        <div className="font-bold text-teal-700 dark:text-teal-400">Thông số đầu ra</div>
                        <div className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                          AC, BC, h, M<sub className="text-[0.75em]">c</sub>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400">
                          Tính tức thì cự ly ngắm, chiều cao vượt sông và trung tuyến.
                        </p>
                      </div>
                    </div>

                    {/* Fixed 3-Photo Product Hardware Gallery */}
                    <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Hình ảnh thực tế sản phẩm
                        </h3>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          3 ảnh · Nhấn vào ảnh để phóng to
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {PRODUCT_PHOTOS.map((photo, index) => {
                          const isFeaturedWide = index === 0;
                          return (
                            <div
                              key={photo.id}
                              className={`rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/40 flex flex-col ${
                                isFeaturedWide ? 'sm:col-span-2' : ''
                              }`}
                            >
                              <div
                                className={`relative bg-slate-200/70 dark:bg-slate-800 overflow-hidden group cursor-pointer ${
                                  isFeaturedWide ? 'aspect-video sm:max-h-80' : 'aspect-4/3'
                                }`}
                                onClick={() => setPreviewPhoto(photo)}
                              >
                                <img
                                  src={photo.src}
                                  alt={photo.caption}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPreviewPhoto(photo);
                                  }}
                                  title="Phóng to ảnh"
                                  aria-label={`Phóng to ${photo.caption}`}
                                  className="absolute top-2 right-2 p-2 rounded-lg bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors cursor-pointer"
                                >
                                  <Maximize2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="p-3 flex items-center gap-2">
                                <span className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
                                  0{index + 1}.
                                </span>
                                <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
                                  {photo.caption}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Accordion Part 3: User Guide & YouTube Video */}
              <div className="rounded-2xl overflow-hidden border border-sky-200/80 dark:border-sky-900/60 bg-white dark:bg-slate-900 shadow-xs transition-colors">
                <button
                  type="button"
                  aria-expanded={openPart3}
                  onClick={() => setOpenPart3((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-600 hover:to-cyan-700 text-white text-left font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
                >
                  <span>PHẦN 3 - HƯỚNG DẪN SỬ DỤNG SẢN PHẨM</span>
                  <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    {openPart3 ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {openPart3 && (
                  <div className="p-5 space-y-4 animate-liquid-layer">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        <PlayCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span>Video hướng dẫn thao tác thực tế</span>
                      </div>

                      <a
                        href={YOUTUBE_WATCH_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Mở trên YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    {/* Responsive 16:9 YouTube Embed */}
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <iframe
                        src={YOUTUBE_EMBED_URL}
                        title="Video hướng dẫn sử dụng sản phẩm đo khoảng cách tia Laser"
                        className="absolute inset-0 w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>

                    {/* Concise 3-step summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white">
                          01. Đặt thanh chuẩn AB
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          Cố định chân đế và thanh chuẩn dài {Number(baseline.toFixed(3))}m tại bờ an toàn, hướng mặt đo về phía mục tiêu bên kia sông/hồ.
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white">
                          02. Ngắm hội tụ hai tia Laser
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          Xoay hai đầu đo tại A và B sao cho hai điểm tia laser giao nhau đúng tại vị trí C cần cứu hộ, rồi đọc góc α và β trên thước góc.
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white">
                          03. Nhập số liệu &amp; chọn phương án
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          Nhập hai góc α, β vào mục Tính năng sản phẩm để nhận ngay cự ly AC, BC, chiều cao h và trung tuyến M<sub className="text-[0.75em]">c</sub>.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Full-width Liquid Glass Primary CTA (matches reference "Vào học ngay >") */}
              <button
                type="button"
                onClick={onOpenFeatures}
                className="relative overflow-hidden w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-sky-500/95 via-sky-600/95 to-cyan-600/95 hover:from-sky-500 hover:to-cyan-600 text-white text-sm sm:text-base font-bold border border-white/45 shadow-[0_10px_28px_-4px_rgba(2,132,199,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.5)] backdrop-blur-md transition-all active:scale-[0.99] cursor-pointer"
              >
                <span className="pointer-events-none absolute inset-x-4 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/25 to-transparent" />
                <span className="relative z-10">Mở công cụ đo &amp; mô phỏng</span>
                <ChevronRight className="relative z-10 w-5 h-5" />
              </button>
            </div>
          )}

          {activeSubTab === 'overview' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Đo gián tiếp an toàn</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Đội cứu hộ đứng hoàn toàn bên bờ an toàn, không cần lội nước hay căng dây thăm dò trước khi biết chính xác khoảng cách vượt sông.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Đa dạng chỉ số thực địa</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Cung cấp đồng thời cự ly từ hai đầu đo (<span className="font-mono">AC, BC</span>), bề rộng vuông góc (<span className="font-mono">h</span>) và khoảng cách tới trung điểm thanh ngang (<span className="font-mono">M<sub className="text-[0.75em]">c</sub></span>).
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Mô phỏng &amp; lưu nhật ký</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Hỗ trợ kéo thả mục tiêu C trực quan trên sông, nhập góc theo Độ thập phân hoặc Độ · Phút · Giây và lưu lịch sử đo đạc.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onOpenPrinciple}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 text-xs sm:text-sm font-semibold hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Xem trang Nguyên lý hoạt động</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenFeatures}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  <span>Mở công cụ đo &amp; mô phỏng</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeSubTab === 'formulas' && (
            <section id="formulas">
              <FormulaBreakdown result={result} />
            </section>
          )}
        </LiquidTransitionPanel>
      </div>

      {/* Group Photo Section at Bottom of Product Introduction Tab */}
      <section className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Nhóm thực hiện dự án
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nhóm 4 - Lớp 10C09 · Trường THPT Lý Thường Kiệt
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Nhấn vào ảnh để phóng to
          </span>
        </div>

        <div
          className="relative bg-slate-100 dark:bg-slate-950 overflow-hidden group cursor-pointer"
          onClick={() => setPreviewPhoto(GROUP_PHOTO)}
        >
          <img
            src={GROUP_PHOTO.src}
            alt={GROUP_PHOTO.caption}
            referrerPolicy="no-referrer"
            className="w-full h-auto max-h-[520px] object-cover object-center transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewPhoto(GROUP_PHOTO);
            }}
            title="Phóng to ảnh nhóm"
            aria-label="Phóng to ảnh tập thể nhóm 4"
            className="absolute top-3 right-3 p-2 rounded-lg bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Product Photo Lightbox Modal */}
      {previewPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewPhoto.caption || 'Xem ảnh sản phẩm'}
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {previewPhoto.caption || 'Ảnh sản phẩm'}
              </p>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Đóng xem ảnh"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-100 dark:bg-slate-950 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={previewPhoto.src}
                alt={previewPhoto.caption}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
