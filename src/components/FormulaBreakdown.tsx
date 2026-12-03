import React, { useState } from 'react';
import { TriangleResult } from '../types/trigonometry';
import { BookOpen, Check, Copy } from 'lucide-react';
import { LiquidSegmentedControl, LiquidTransitionPanel } from './LiquidControls';

interface FormulaBreakdownProps {
  result: TriangleResult;
}

export const FormulaBreakdown: React.FC<FormulaBreakdownProps> = ({ result }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'stepByStep' | 'theory'>('stepByStep');
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [tabDirection, setTabDirection] = useState<'forward' | 'backward'>('forward');

  const handleSelectTab = (nextTab: 'stepByStep' | 'theory') => {
    if (nextTab === activeTab) return;
    setTabDirection(nextTab === 'theory' ? 'forward' : 'backward');
    setTabSwitchCount((c) => c + 1);
    setActiveTab(nextTab);
  };

  const copyDetailedSolution = () => {
    if (!result.isValid) return;

    const text = `=== BÁO CÁO TÍNH TOÁN ĐO KHOẢNG CÁCH THEO ĐỊNH LÝ SIN ===
- Cạnh chuẩn đáy c (AB) = ${Number(result.baseline.toFixed(3))} m
- Góc ngắm tại Đầu A (∠CAB) = ${result.angleA.toFixed(2)}° (sin A = ${result.sinA.toFixed(5)})
- Góc ngắm tại Đầu B (∠CBA) = ${result.angleB.toFixed(2)}° (sin B = ${result.sinB.toFixed(5)})

1. Tính góc thứ ba tại mục tiêu C:
   ∠C = 180° - (∠A + ∠B) = 180° - (${result.angleA.toFixed(2)}° + ${result.angleB.toFixed(2)}°) = ${result.angleC.toFixed(2)}°
   sin C = ${result.sinC.toFixed(5)}

2. Áp dụng Định lý Sin:
   c / sin C = a / sin A = b / sin B

3. Khoảng cách từ Đầu A tới Mục tiêu C (cạnh b = AC):
   b = (c · sin B) / sin C = (${result.baseline} · ${result.sinB.toFixed(5)}) / ${result.sinC.toFixed(5)} = ${result.distanceAC.toFixed(4)} m

4. Khoảng cách từ Đầu B tới Mục tiêu C (cạnh a = BC):
   a = (c · sin A) / sin C = (${result.baseline} · ${result.sinA.toFixed(5)}) / ${result.sinC.toFixed(5)} = ${result.distanceBC.toFixed(4)} m

5. Khoảng cách vuông góc tới đường mốc AB (chiều cao h):
   h = b · sin A = ${result.distanceAC.toFixed(4)} · ${result.sinA.toFixed(5)} = ${result.perpendicularHeight.toFixed(4)} m

6. Đường trung tuyến từ đầu C (Khoảng cách từ giao điểm 2 tia laser đến trung điểm thanh ngang):
   M_c = √(2(a² + b²) - c²) / 2 = ${result.medians.mc.toFixed(4)} m
`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-colors space-y-6">
      {/* Title & Copy Solution Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Diễn giải Toán học & Các bước Tính toán
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chi tiết các bước suy luận và thay số thực tế theo Định lý Sin
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto max-w-full">
          {/* Liquid Glass Tabs */}
          <LiquidSegmentedControl
            ariaLabel="Chế độ xem diễn giải"
            value={activeTab}
            onChange={handleSelectTab}
            className="w-full sm:w-auto max-w-full"
            options={[
              { value: 'stepByStep', label: 'Các bước thế số' },
              { value: 'theory', label: 'Lý thuyết & Ứng dụng' },
            ]}
          />

          <button
            onClick={copyDetailedSolution}
            disabled={!result.isValid}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-40 whitespace-nowrap"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? 'Đã sao chép' : 'Sao chép lời giải'}</span>
          </button>
        </div>
      </div>

      <LiquidTransitionPanel
        activeKey={activeTab}
        direction={tabDirection}
        switchCount={tabSwitchCount}
        sheenHeightClass="h-56"
      >
      {activeTab === 'stepByStep' ? (
        result.isValid ? (
          <div className="space-y-4">
            {/* Step 1 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-md bg-sky-600 text-white font-bold text-xs flex items-center justify-center">
                  1
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tính góc thứ ba ∠C tại vị trí mục tiêu
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                Tổng 3 góc trong một tam giác bất kì luôn bằng 180°:
              </p>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs space-y-1.5">
                <div className="text-slate-500 dark:text-slate-400">
                  ∠C = 180° - (∠A + ∠B)
                </div>
                <div className="text-slate-900 dark:text-white font-semibold">
                  ∠C = 180° - ({result.angleA.toFixed(2)}° + {result.angleB.toFixed(2)}°) = <span className="text-sky-600 dark:text-sky-400">{result.angleC.toFixed(2)}°</span>
                </div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                  ⇒ sin C = sin({result.angleC.toFixed(2)}°) ≈ {result.sinC.toFixed(6)}
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-md bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Thiết lập hệ thức Định lý Sin
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                Trong tam giác ABC, tỉ số giữa độ dài mỗi cạnh và sin của góc đối diện luôn bằng nhau:
              </p>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-center text-sm font-semibold text-indigo-600 dark:text-indigo-400 overflow-x-auto">
                <span className="text-slate-900 dark:text-white">a / sin A</span> = <span className="text-slate-900 dark:text-white">b / sin B</span> = <span className="text-emerald-600 dark:text-emerald-400">c / sin C</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 break-words">
                Trong bài toán này, cạnh đáy chuẩn <code className="font-mono text-emerald-600 font-bold">c = {Number(result.baseline.toFixed(3))} m</code> đã biết, do đó tỉ số chuẩn là:{' '}
                <code className="font-mono text-slate-700 dark:text-slate-300">k = {Number(result.baseline.toFixed(3))} / sin({result.angleC.toFixed(2)}°) ≈ {(result.baseline / result.sinC).toFixed(4)}</code>
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-md bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                  3
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tính hai cự ly ngắm từ Đầu A và Đầu B tới Mục tiêu C
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                {/* Side AC (b) */}
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-sky-200 dark:border-sky-800 font-mono text-xs space-y-1">
                  <div className="text-sky-700 dark:text-sky-400 font-bold">Khoảng cách AC (cạnh b):</div>
                  <div className="text-slate-500">b = (c · sin B) / sin C</div>
                  <div className="text-slate-700 dark:text-slate-300">
                    b = ({result.baseline} · sin({result.angleB.toFixed(2)}°)) / sin({result.angleC.toFixed(2)}°)
                  </div>
                  <div className="text-slate-700 dark:text-slate-300">
                    b = ({result.baseline} · {result.sinB.toFixed(5)}) / {result.sinC.toFixed(5)}
                  </div>
                  <div className="text-sky-600 dark:text-sky-400 font-bold text-sm pt-1 border-t border-slate-100 dark:border-slate-800">
                    ⇒ AC = {result.distanceAC.toFixed(4)} mét
                  </div>
                </div>

                {/* Side BC (a) */}
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-amber-200 dark:border-amber-800 font-mono text-xs space-y-1">
                  <div className="text-amber-700 dark:text-amber-400 font-bold">Khoảng cách BC (cạnh a):</div>
                  <div className="text-slate-500">a = (c · sin A) / sin C</div>
                  <div className="text-slate-700 dark:text-slate-300">
                    a = ({result.baseline} · sin({result.angleA.toFixed(2)}°)) / sin({result.angleC.toFixed(2)}°)
                  </div>
                  <div className="text-slate-700 dark:text-slate-300">
                    a = ({result.baseline} · {result.sinA.toFixed(5)}) / {result.sinC.toFixed(5)}
                  </div>
                  <div className="text-amber-600 dark:text-amber-400 font-bold text-sm pt-1 border-t border-slate-100 dark:border-slate-800">
                    ⇒ BC = {result.distanceBC.toFixed(4)} mét
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-md bg-purple-600 text-white font-bold text-xs flex items-center justify-center">
                  4
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tính khoảng cách vuông góc (chiều cao h hạ từ C tới đáy AB)
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                Khoảng cách vuông góc ngắn nhất từ mục tiêu C tới đường nối hai đầu đo AB:
              </p>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-purple-200 dark:border-purple-800 font-mono text-xs space-y-1.5">
                <div className="text-purple-600 dark:text-purple-400 font-bold">
                  h = b · sin A = a · sin B = (c · sin A · sin B) / sin C
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  h = {result.distanceAC.toFixed(4)} · sin({result.angleA.toFixed(2)}°) = {result.distanceAC.toFixed(4)} · {result.sinA.toFixed(5)}
                </div>
                <div className="text-purple-600 dark:text-purple-400 font-bold text-sm pt-1 border-t border-slate-100 dark:border-slate-800">
                  ⇒ h = {result.perpendicularHeight.toFixed(4)} mét
                </div>
              </div>
            </div>

            {/* Step 5: Median from C */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-md bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  5
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tính đường trung tuyến từ đầu C (M<sub className="text-[0.75em]">c</sub>)
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                <strong>Khoảng cách từ giao điểm 2 tia laser đến trung điểm thanh ngang</strong> (từ đỉnh C tới trung điểm M của cạnh đáy chuẩn <code className="font-mono">AB = c</code>):
              </p>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-teal-200 dark:border-teal-800 font-mono text-xs space-y-1.5 overflow-x-auto">
                <div className="text-teal-700 dark:text-teal-400 font-bold">
                  M<sub className="text-[0.75em]">c</sub> = ½√(2a² + 2b² - c²)
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  M<sub className="text-[0.75em]">c</sub> = ½√(2 · {result.distanceBC.toFixed(4)}² + 2 · {result.distanceAC.toFixed(4)}² - {Number(result.baseline.toFixed(3))}²)
                </div>
                <div className="text-teal-600 dark:text-teal-400 font-bold text-sm pt-1 border-t border-slate-100 dark:border-slate-800">
                  ⇒ M<sub className="text-[0.75em]">c</sub> = {result.medians.mc.toFixed(4)} mét
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-sm text-slate-500">
            Không có dữ liệu hợp lệ để hiển thị các bước giải. Vui lòng nhập góc sao cho Tổng A + B &lt; 180°.
          </div>
        )
      ) : (
        /* Theory & Real-world Triangulation Guide */
        <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Nguyên lý Phương pháp Tam giác giác đạc (Triangulation)
            </h4>
            <p>
              Trong đo đạc thực địa và trắc địa bản đồ, khi mục tiêu nằm ở vị trí không thể kéo thước dây trực tiếp tới (ví dụ: bên kia một dòng sông rộng, trên đỉnh một ngọn núi dốc đứng, hoặc một hòn đảo ngoài biển), người ta sử dụng <strong>phương pháp tam giác đạc</strong>:
            </p>
            <ol className="list-decimal pl-5 space-y-1.5 pt-1">
              <li>
                <strong>Tạo một cạnh cơ sở chuẩn (Baseline):</strong> Đặt hai mốc mốc A và mốc B trên mặt đất với khoảng cách đã biết chính xác (ở đây đề bài đặt cố định là <strong>0,885 mét</strong>).
              </li>
              <li>
                <strong>Đo hai góc ngắm:</strong> Dùng máy kinh vĩ (theodolite) hoặc thước đo góc quang học đặt tại Đầu A để ngắm mục tiêu C (thu được góc A), và đặt tại Đầu B để ngắm mục tiêu C (thu được góc B).
              </li>
              <li>
                <strong>Giải tam giác bằng Định lý Sin:</strong> Chỉ với 1 cạnh và 2 góc kề, ta suy ra được toàn bộ kích thước hình học của tam giác, xác định chính xác khoảng cách tới mục tiêu mà không cần đặt chân tới đó.
              </li>
            </ol>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2 text-amber-900 dark:text-amber-200">
            <h4 className="text-sm font-bold flex items-center gap-2">
              <span>Độ nhạy sai số khi đo khoảng cách xa với cạnh đáy ngắn 0,885m</span>
            </h4>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Khi đo một mục tiêu ở rất xa (vài chục đến hàng trăm mét) bằng cạnh đáy chỉ dài 0,885 mét, góc C = 180° - (A+B) sẽ trở nên rất nhỏ (chỉ vài độ hoặc vài phút góc). Trong vùng góc nhỏ, giá trị sin(C) biến động rất mạnh:
            </p>
            <p className="font-mono text-[11px] bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-amber-300 dark:border-amber-800 text-slate-800 dark:text-slate-200">
              Sai số góc ±0.1° ở đầu đo có thể làm kết quả khoảng cách lệch từ vài chục xentimét tới hàng mét. Do đó trong thực tế trắc địa đo xa, các kỹ sư thường mở rộng chiều dài cạnh cơ sở AB (ví dụ 10m, 50m) hoặc dùng thiết bị đo góc laser có độ chính xác giây góc (arcseconds).
            </p>
          </div>
        </div>
      )}
      </LiquidTransitionPanel>
    </div>
  );
};
