import React from 'react';
import { TwoProportionZTest } from '../../types';
import { CheckCircle2, AlertTriangle, Scale, Activity } from 'lucide-react';

interface ZTestCardProps {
  testResult: TwoProportionZTest;
  title?: string;
}

export const ZTestCard: React.FC<ZTestCardProps> = ({ testResult, title = "Two-Proportion Z-Test of Independence" }) => {
  const isSig = testResult.statistically_significant;

  return (
    <div className="civic-card p-5 border-slate-200">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Statistical Hypothesis Testing
          </span>
          <h4 className="text-base font-bold text-slate-900 mt-0.5">
            {title}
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
          {isSig ? 'Statistically Significant (p < 0.05)' : 'Not Significant (p >= 0.05)'}
        </span>
      </div>

      {/* Metric comparison grid */}
      <div className="grid grid-cols-2 gap-3 my-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div>
          <div className="text-[11px] text-slate-500 font-medium">{testResult.group_a_name}</div>
          <div className="text-xl font-extrabold text-red-600 font-mono mt-0.5">
            {(testResult.group_a_rate * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500">
            {testResult.group_a_rejections} / {testResult.group_a_total} Rejections
          </div>
        </div>

        <div>
          <div className="text-[11px] text-slate-500 font-medium">{testResult.group_b_name}</div>
          <div className="text-xl font-extrabold text-slate-700 font-mono mt-0.5">
            {(testResult.group_b_rate * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500">
            {testResult.group_b_rejections} / {testResult.group_b_total} Rejections
          </div>
        </div>
      </div>

      {/* Test statistics */}
      <div className="grid grid-cols-3 gap-2 text-xs border-t border-slate-200/80 pt-3">
        <div>
          <span className="text-slate-500 text-[11px]">Z-Statistic:</span>
          <p className="font-mono font-bold text-slate-800">{testResult.z_statistic.toFixed(2)}</p>
        </div>
        <div>
          <span className="text-slate-500 text-[11px]">p-value:</span>
          <p className={`font-mono font-extrabold ${isSig ? 'text-red-600' : 'text-slate-800'}`}>
            {testResult.p_value < 0.0001 ? '< 0.0001' : testResult.p_value.toFixed(4)}
          </p>
        </div>
        <div>
          <span className="text-slate-500 text-[11px]">95% CI (Difference):</span>
          <p className="font-mono font-medium text-slate-700 text-[11px]">
            [{(testResult.confidence_interval_95[0] * 100).toFixed(1)}%, {(testResult.confidence_interval_95[1] * 100).toFixed(1)}%]
          </p>
        </div>
      </div>

      {/* Narrative Interpretation */}
      <p className="text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100 leading-relaxed bg-slate-50/50 p-2.5 rounded-lg">
        <strong>Audit Finding:</strong> {testResult.interpretation}
      </p>
    </div>
  );
};
