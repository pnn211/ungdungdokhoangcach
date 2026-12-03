import React, { useState } from 'react';
import { MeasurementRecord, TriangleResult } from '../types/trigonometry';
import { calculateTriangle, formatMeters } from '../utils/trigonometry';
import { BookmarkPlus, Trash2, Download, History } from 'lucide-react';

interface MeasurementHistoryProps {
  currentResult: TriangleResult;
  history: MeasurementRecord[];
  onSaveRecord: (name: string) => void;
  onDeleteRecord: (id: string) => void;
  onLoadRecord: (record: MeasurementRecord) => void;
  onClearHistory: () => void;
}

export const MeasurementHistory: React.FC<MeasurementHistoryProps> = ({
  currentResult,
  history,
  onSaveRecord,
  onDeleteRecord,
  onLoadRecord,
  onClearHistory,
}) => {
  const [recordName, setRecordName] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentResult.isValid) return;
    const name = recordName.trim() || `Phép đo ${history.length + 1} (${currentResult.angleA.toFixed(1)}° / ${currentResult.angleB.toFixed(1)}°)`;
    onSaveRecord(name);
    setRecordName('');
  };

  const exportToJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `do_khoang_cach_laser_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="history" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-colors space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Nhật ký & Lưu trữ Phép đo ({history.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lưu lại các kết quả đo đạc từ cạnh chuẩn 0,885m để đối chiếu và xuất dữ liệu
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={exportToJson}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất JSON</span>
            </button>
            <button
              onClick={onClearHistory}
              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors text-xs"
              title="Xóa toàn bộ lịch sử"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Save current form */}
      <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={recordName}
          onChange={(e) => setRecordName(e.target.value)}
          placeholder="Đặt tên cho phép đo hiện tại (ví dụ: Cột cờ sân trường, Cây bờ kênh...)"
          disabled={!currentResult.isValid}
          className="flex-1 min-w-0 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!currentResult.isValid}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shadow-xs"
        >
          <BookmarkPlus className="w-4 h-4" />
          <span>Lưu phép đo</span>
        </button>
      </form>

      {/* History Table / Cards */}
      {history.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
          Chưa có phép đo nào được lưu. Hãy nhập 2 góc rồi nhấn "Lưu phép đo".
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3 font-semibold">Tên mục tiêu / Phép đo</th>
                <th className="py-2.5 px-3 font-semibold">Cạnh đáy</th>
                <th className="py-2.5 px-3 font-semibold">Góc A (α)</th>
                <th className="py-2.5 px-3 font-semibold">Góc B (β)</th>
                <th className="py-2.5 px-3 font-semibold">Khoảng cách AC</th>
                <th className="py-2.5 px-3 font-semibold">Khoảng cách BC</th>
                <th className="py-2.5 px-3 font-semibold">Đường cao h</th>
                <th
                  className="py-2.5 px-3 font-semibold"
                  title="Khoảng cách từ giao điểm 2 tia laser đến trung điểm thanh ngang"
                >
                  Trung tuyến từ C (M<sub className="text-[0.75em]">c</sub>)
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
              {history.map((record) => {
                const medianMc =
                  record.medianMC ??
                  calculateTriangle({
                    baseline: record.baseline,
                    angleA: record.angleA,
                    angleB: record.angleB,
                  }).medians.mc;
                return (
                <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-900 dark:text-white">
                    {record.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                    {Number(record.baseline.toFixed(3))}m
                  </td>
                  <td className="py-2.5 px-3 text-sky-600 dark:text-sky-400 font-bold">
                    {record.angleA.toFixed(1)}°
                  </td>
                  <td className="py-2.5 px-3 text-amber-600 dark:text-amber-400 font-bold">
                    {record.angleB.toFixed(1)}°
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200 font-bold">
                    {formatMeters(record.distanceAC, 2)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200 font-bold">
                    {formatMeters(record.distanceBC, 2)}
                  </td>
                  <td className="py-2.5 px-3 text-purple-600 dark:text-purple-400 font-bold">
                    {formatMeters(record.perpendicularHeight, 2)}
                  </td>
                  <td className="py-2.5 px-3 text-teal-600 dark:text-teal-400 font-bold">
                    {formatMeters(medianMc, 2)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1 font-sans">
                      <button
                        onClick={() => onLoadRecord(record)}
                        className="px-2 py-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded transition-colors"
                        title="Tải lại vào mô hình"
                      >
                        Nạp
                      </button>
                      <button
                        onClick={() => onDeleteRecord(record.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                        title="Xóa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
