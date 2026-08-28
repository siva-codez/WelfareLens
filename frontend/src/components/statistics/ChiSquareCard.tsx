import React from 'react';
import { ChiSquareTest } from '../../types';
import { CheckCircle2, AlertTriangle, Table2 } from 'lucide-react';

interface ChiSquareCardProps {
  testResult: ChiSquareTest;
}

export const ChiSquareCard: React.FC<ChiSquareCardProps> = ({ testResult }) => {
  const isSig = testResult.statistically_significant;

  return (
    <div className="civic-card p-5 border-slate-200">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Categorical Independence Test
          </span>
          <h4 className="text-base font-bold text-slate-900 mt-0.5">
            Chi-Square Test ({testResult.attribute.replace('_', ' ').toUpperCase()})
          </h4>
        </div>
        <span
          className={`civic-badge-pill border ${
            isSig
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}
        >
          {isSig ? (
            <AlertTriangle className="w-3 h-3 text-red-600 mr-1" />
          ) : (
            <CheckCircle2 className="w-3 h-3 text-slate-500 mr-1" />
          )}
          {isSig ? 'Statistically Dependent (p < 0.05)' : 'Independent (p >= 0.05)'}
        </span>
      </div>

      {/* Contingency Table Preview */}
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
            <tr>
              <th className="p-2.5">Category</th>
              <th className="p-2.5 text-right">Approved</th>
              <th className="p-2.5 text-right">Rejected</th>
              <th className="p-2.5 text-right">Rejection %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {Object.entries(testResult.contingency_table || {}).map(([cat, counts]) => {
              const total = (counts.APPROVED || 0) + (counts.REJECTED || 0);
              const rejRate = total > 0 ? ((counts.REJECTED || 0) / total) * 100 : 0;
              return (
                <tr key={cat} className="hover:bg-slate-50">
                  <td className="p-2.5 font-semibold text-slate-800">{cat}</td>
                  <td className="p-2.5 text-right text-emerald-700 font-mono">{counts.APPROVED || 0}</td>
                  <td className="p-2.5 text-right text-red-600 font-mono">{counts.REJECTED || 0}</td>
                  <td className="p-2.5 text-right font-mono font-bold text-slate-900">{rejRate.toFixed(1)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Test statistics footer */}
      <div className="grid grid-cols-3 gap-2 text-xs border-t border-slate-200/80 pt-3">
        <div>
          <span className="text-slate-500 text-[11px]">χ²-Statistic:</span>
          <p className="font-mono font-bold text-slate-800">{testResult.chi2_statistic.toFixed(2)}</p>
        </div>
        <div>
          <span className="text-slate-500 text-[11px]">p-value:</span>
          <p className={`font-mono font-extrabold ${isSig ? 'text-red-600' : 'text-slate-800'}`}>
            {testResult.p_value < 0.0001 ? '< 0.0001' : testResult.p_value.toFixed(4)}
          </p>
        </div>
        <div>
          <span className="text-slate-500 text-[11px]">Deg. of Freedom:</span>
          <p className="font-mono font-bold text-slate-800">{testResult.degrees_of_freedom}</p>
        </div>
      </div>

      <p className="text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100 leading-relaxed bg-slate-50/50 p-2.5 rounded-lg">
        {testResult.interpretation}
      </p>
    </div>
  );
};
