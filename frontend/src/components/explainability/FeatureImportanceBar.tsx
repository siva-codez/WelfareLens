import React from 'react';
import { GlobalFeatureImportance } from '../../types';

interface FeatureImportanceBarProps {
  features: GlobalFeatureImportance[];
  limit?: number;
}

export const FeatureImportanceBar: React.FC<FeatureImportanceBarProps> = ({
  features,
  limit = 8,
}) => {
  const displayFeatures = features.slice(0, limit);
  const maxImpact = Math.max(...displayFeatures.map(f => f.mean_abs_shap), 0.01);

  const categoryColors: Record<string, string> = {
    DOCUMENTATION: 'bg-sky-500',
    ECONOMIC: 'bg-indigo-500',
    GEOGRAPHIC: 'bg-amber-500',
    DEMOGRAPHIC: 'bg-purple-500',
    PROCESS: 'bg-emerald-500',
  };

  return (
    <div className="space-y-3">
      {displayFeatures.map((f, idx) => {
        const pct = Math.min(100, Math.max(5, (f.mean_abs_shap / maxImpact) * 100));
        const colorClass = categoryColors[f.category] || 'bg-slate-500';

        return (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">{f.feature_name}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">
                  {f.category}
                </span>
              </div>
              <span className="font-mono text-slate-600 font-bold">
                {f.mean_abs_shap.toFixed(3)}
              </span>
            </div>

            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                style={{ width: `${pct}%` }}
              ></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
