import React from 'react';
import { ArrowRight, Compass, ShieldAlert, BookOpen } from 'lucide-react';

interface OperatingPrincipleViewProps {
  baseline: number;
  onOpenFeatures: () => void;
  onOpenFormulas: () => void;
}

export const OperatingPrincipleView: React.FC<OperatingPrincipleViewProps> = ({
  baseline,
  onOpenFeatures,
  onOpenFormulas,
}) => {
  return (
    <div id="principle-page" className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400">
              <Compass className="w-4 h-4" />
              <span>Quy trình Cứu hộ Thực địa</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
              Nguyên lý hoạt động trong cứu hộ thực địa
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              Phương pháp đo gián tiếp bằng tam giác đạc tia laser giúp đội cứu hộ tính toán chính xác bề rộng vượt sông và cự ly tiếp cận mục tiêu mà không cần vượt dòng nước nguy hiểm.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenFeatures}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            <span>Thử mô phỏng ngay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Step Field Rescue Principle */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              01. Cố định cạnh chuẩn
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Thiết lập hai đầu đo A và B bên bờ an toàn
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Hai điểm ngắm được cố định trên thanh chuẩn dài{' '}
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {Number(baseline.toFixed(3))} m
              </span>{' '}
              ngay tại bờ gần mà không cần vượt qua dòng nước lũ hay vật cản.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-sky-600 dark:text-sky-400 font-mono">
              02. Ngắm tia Laser xác định góc
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Thu số đo góc ngắm ∠A và ∠B về mục tiêu C
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Chiếu tia laser từ hai đầu thanh đo tới cùng một điểm mục tiêu bên kia sông hồ để đo chính xác hai góc kề đáy tam giác (<span className="font-mono">∠CAB</span> và <span className="font-mono">∠CBA</span>).
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono">
              03. Tính cự ly &amp; phương án cứu hộ
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Giải tam giác bằng Định lý Sin tức thì
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Xác định ngay cự ly từ từng đầu đo (<span className="font-mono">AC, BC</span>), bề rộng vượt sông ngắn nhất (<span className="font-mono">h</span>) và khoảng cách trung tâm (<span className="font-mono">M<sub className="text-[0.75em]">c</sub></span>) để chuẩn bị dây cứu sinh, ca nô hoặc cầu phao phù hợp.
            </p>
          </div>
        </div>
      </section>

      {/* Field Schematic & Accuracy Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Ý nghĩa các đại lượng trong phương án cứu hộ
          </h3>
          <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400 shrink-0 w-10">AC (b)</span>
              <span>Khoảng cách ngắm thẳng từ đầu đo A bên bờ gần tới vị trí mục tiêu C bên kia bờ.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0 w-10">BC (a)</span>
              <span>Khoảng cách ngắm thẳng từ đầu đo B tới mục tiêu C, hỗ trợ đối chiếu góc phóng dây.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono font-bold text-purple-600 dark:text-purple-400 shrink-0 w-10">h</span>
              <span>Chiều cao vuông góc — bề rộng vượt sông ngắn nhất để ước tính chiều dài dây tối thiểu.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400 shrink-0 w-10">
                M<sub className="text-[0.75em]">c</sub>
              </span>
              <span>Khoảng cách từ giao điểm 2 tia laser đến trung điểm thanh ngang — căn cứ đặt trục tời hoặc điểm neo chính giữa.</span>
            </li>
          </ul>
        </section>

        <section className="bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-6 shadow-xs space-y-3.5">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h3 className="text-base font-bold">
              Lưu ý sai số khi đo cự ly xa bằng đáy chuẩn {Number(baseline.toFixed(3))}m
            </h3>
          </div>
          <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
            Khi mục tiêu ở xa nhiều chục mét trong khi thanh chuẩn dài {Number(baseline.toFixed(3))} m, góc mở tại mục tiêu <code className="font-mono font-bold">∠C = 180° - (∠A + ∠B)</code> trở nên rất nhỏ. Chỉ một độ lệch ±0,1° ở đầu đo góc cũng có thể làm kết quả thay đổi đáng kể.
          </p>
          <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
            Vì vậy ngoài thực địa cần cố định thanh ngang thật vững, ngắm chính xác vào cùng một điểm phản xạ trên bờ đối diện và có thể mở khóa cạnh đáy để mở rộng khoảng cách AB khi cần đo tầm xa.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenFormulas}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Xem chi tiết các bước thế số Định lý Sin →</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
