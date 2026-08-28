import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { FairnessCategory } from '../types';
import { DisparateImpactCard } from '../components/fairness/DisparateImpactCard';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  Scale,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  TrendingDown,
  Info
} from 'lucide-react';

export const FairnessAuditPage: React.FC = () => {
  const [categories, setCategories] = useState<FairnessCategory[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadFairnessData = async () => {
      try {
        setIsLoading(true);
        const data = await api.getFairnessDashboard();
        setCategories(data.categories);
        setSummary(data.summary);
      } catch (err) {
        console.error('Error fetching fairness dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadFairnessData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={8} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Fairness & Disparate Impact Auditing
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
              EEOC 80% Rule Standard
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluating algorithmic equity, selection rate parity, and demographic disparities across protected slices.
          </p>
        </div>
      </div>

      {/* Summary Banner */}
      {summary && (
        <div className="civic-card p-5 bg-white border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[11px] text-slate-500 font-bold uppercase">Cohorts Audited</span>
              <div className="text-xl font-extrabold text-slate-900 font-mono mt-0.5">
                {summary.total_categories_analyzed} Categories
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[11px] text-slate-500 font-bold uppercase">Potential Concerns</span>
              <div className="text-xl font-extrabold text-red-600 font-mono mt-0.5">
                {summary.potential_concerns_found} Detected
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[11px] text-slate-500 font-bold uppercase">Watch Alerts</span>
              <div className="text-xl font-extrabold text-amber-600 font-mono mt-0.5">
                {summary.watch_alerts_found} Active
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[11px] text-slate-500 font-bold uppercase">Equity Standard</span>
              <div className="text-sm font-bold text-slate-800 font-mono mt-1">
                4/5ths (0.80) Threshold
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2">
            <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <span>
              <strong>Primary Audit Insight:</strong> {summary.key_finding}
            </span>
          </div>
        </div>
      )}

      {/* Fairness Categories Grid */}
      <div className="space-y-6">
        {categories.map((cat) => (
          <DisparateImpactCard key={cat.category_name} category={cat} />
        ))}
      </div>

      {/* Responsible AI Disclaimer */}
      <ResponsibleAINote
        text="Fairness metrics measure statistical parity differentials across demographic categories. Potential concerns indicate structural barriers requiring operational review, not definitive proof of unlawful bias or legal discrimination."
      />
    </div>
  );
};
