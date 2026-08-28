import React from 'react';
import { FairnessCategory } from '../../types';
import { Scale, AlertCircle, CheckCircle2, Info } from 'lucide-react';

interface DisparateImpactCardProps {
  category: FairnessCategory;
}

export const DisparateImpactCard: React.FC<DisparateImpactCardProps> = ({ category }) => {
  const isConcern = category.overall_category_status === 'POTENTIAL_CONCERN';
  const isWatch = category.overall_category_status === 'WATCH';

  return (
    <div className="civic-card p-5 border-slate-200">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Demographic & Asset Parity Audit
          </span>
          <h4 className="text-base font-bold text-slate-900 mt-0.5">
            {category.category_name}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Reference Benchmark Cohort: <strong className="text-slate-800">{category.reference_group}</strong>
          </p>
        </div>
        <span
          className={`civic-badge-pill border ${
            isConcern
              ? 'bg-red-50 text-red-700 border-red-200'
              : isWatch
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {isConcern ? (
            <AlertCircle className="w-3 h-3 text-red-600 mr-1" />
          ) : (
            <CheckCircle2 className="w-3 h-3 text-emerald-600 mr-1" />
          )}
          {isConcern ? 'Potential Disparity Detected' : isWatch ? 'Watch Alert' : 'Parity Aligned'}
        </span>
      </div>

      {/* Cohorts Table */}
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
            <tr>
              <th className="p-2.5">Subgroup</th>
              <th className="p-2.5 text-right">Applications</th>
              <th className="p-2.5 text-right">Approval Rate</th>
              <th className="p-2.5 text-right">Disparate Impact</th>
              <th className="p-2.5 text-right">Parity Delta</th>
              <th className="p-2.5 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {category.groups.map((grp) => {
              const di = grp.disparate_impact_ratio;
              const isGrpConcern = grp.status === 'POTENTIAL_CONCERN';
              const isGrpWatch = grp.status === 'WATCH';

              return (
                <tr key={grp.group_name} className="hover:bg-slate-50">
                  <td className="p-2.5 font-semibold text-slate-800">{grp.group_name}</td>
                  <td className="p-2.5 text-right font-mono text-slate-600">{grp.total_applications.toLocaleString()}</td>
                  <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                    {(grp.approval_rate * 100).toFixed(1)}%
                  </td>
                  <td className="p-2.5 text-right font-mono font-extrabold">
                    <span
                      className={`px-1.5 py-0.5 rounded ${
                        isGrpConcern
                          ? 'bg-red-100 text-red-800'
                          : isGrpWatch
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {di.toFixed(2)}x
                    </span>
                  </td>
                  <td className="p-2.5 text-right font-mono text-slate-600">
                    {grp.demographic_parity_diff > 0 ? '+' : ''}
                    {(grp.demographic_parity_diff * 100).toFixed(1)}%
                  </td>
                  <td className="p-2.5 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        isGrpConcern
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : isGrpWatch
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {grp.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex items-start gap-2">
        <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
        <span>{category.disclaimer}</span>
      </div>
    </div>
  );
};
