import React from 'react';
import { WaterfallItem } from '../../types';
import { ArrowUpRight, ArrowDownRight, Activity, HelpCircle } from 'lucide-react';

interface SHAPWaterfallProps {
  data: WaterfallItem[];
  baseValue: number;
  finalScore: number;
}

export const SHAPWaterfall: React.FC<SHAPWaterfallProps> = ({
  data,
  baseValue,
  finalScore,
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="p-6 text-center text-xs text-slate-500">
        No waterfall decomposition available.
      </div>
    );
  }

  // Find max value to scale bars cleanly
  const maxVal = Math.max(...data.map(d => Math.abs(d.value)), 1.0);

  return (
    <div className="space-y-4">
      {/* Visual Header */}
      <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
        <div>
          <span className="text-slate-500 font-medium">Population Base Value:</span>{' '}
          <strong className="text-slate-900 font-mono font-bold">{Math.round(baseValue * 100)}% Rejection Likelihood</strong>
        </div>
        <div className="text-slate-400">→</div>
        <div>
          <span className="text-slate-500 font-medium">Final Output Score:</span>{' '}
          <strong className="text-red-700 font-mono font-extrabold text-sm">{Math.round(finalScore * 100)}%</strong>
        </div>
      </div>

      {/* Waterfall Steps */}
      <div className="space-y-2.5 pt-2">
        {data.map((item, idx) => {
          const isTotal = item.is_total;
          const isPositive = item.step > 0;
          const barWidth = Math.min(100, Math.max(8, (Math.abs(item.value) / maxVal) * 100));
          const stepDeltaWidth = Math.min(60, Math.max(4, (Math.abs(item.step) / maxVal) * 100));

          return (
            <div
              key={idx}
              className={`p-3 rounded-lg border transition-all ${
                isTotal
                  ? 'bg-slate-900 text-white border-slate-800 font-semibold'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2">
                  {!isTotal && (
                    isPositive ? (
                      <ArrowUpRight className="w-4 h-4 text-red-500 shrink-0" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-emerald-500 shrink-0" />
                    )
                  )}
                  <span className={isTotal ? 'font-bold text-sky-300' : 'font-semibold text-slate-800'}>
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  {!isTotal && (
                    <span
                      className={`text-[11px] font-bold px-1.5 py-0.2 rounded ${
                        isPositive
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {(item.step * 100).toFixed(1)}%
                    </span>
                  )}
                  <span className={isTotal ? 'text-white font-extrabold text-sm' : 'text-slate-600 font-medium'}>
                    {(item.value * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Progress visual bar */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isTotal
                      ? 'bg-sky-400'
                      : isPositive
                      ? 'bg-red-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${barWidth}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
