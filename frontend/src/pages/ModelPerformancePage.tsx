import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { ModelPerformanceData } from '../types';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  Cpu,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  BarChart3,
  Scale,
  ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';

export const ModelPerformancePage: React.FC = () => {
  const [data, setData] = useState<ModelPerformanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setIsLoading(true);
        const res = await api.getModelMetrics();
        setData(res);
      } catch (err) {
        console.error('Error fetching model performance:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={8} />
      </div>
    );
  }

  const { models, confusion_matrix, roc_curve, feature_importances, dataset_summary, responsible_ai_note } = data;

  const totalEvaluated =
    confusion_matrix.true_positive +
    confusion_matrix.false_positive +
    confusion_matrix.true_negative +
    confusion_matrix.false_negative;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Machine Learning Benchmarking & Diagnostics
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
              Multi-Model Evaluation
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Comparative evaluation of 4 baseline classifiers across 25,000 synthetic administrative records.
          </p>
        </div>
      </div>

      {/* Model Benchmark Comparison Table */}
      <div className="civic-card overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">1. Classifier Performance Comparison</h3>
          <p className="text-xs text-slate-500">
            Held-out test split (20% evaluation / 5,000 unseen applications)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Model Name</th>
                <th className="p-3.5">Model Architecture</th>
                <th className="p-3.5 text-right">Accuracy</th>
                <th className="p-3.5 text-right">Precision</th>
                <th className="p-3.5 text-right">Recall</th>
                <th className="p-3.5 text-right">F1 Score</th>
                <th className="p-3.5 text-right">ROC-AUC</th>
                <th className="p-3.5 text-center">Auditing Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {models.map((m) => (
                <tr key={m.model_name} className={`hover:bg-slate-50 ${m.is_primary ? 'bg-sky-50/40 font-semibold' : ''}`}>
                  <td className="p-3.5 text-slate-900 flex items-center gap-2">
                    <Cpu className={`w-4 h-4 ${m.is_primary ? 'text-sky-600' : 'text-slate-400'}`} />
                    <span>{m.model_name}</span>
                  </td>
                  <td className="p-3.5 text-slate-600 font-mono">{m.model_type}</td>
                  <td className="p-3.5 text-right font-mono font-bold text-slate-900">
                    {(m.accuracy * 100).toFixed(2)}%
                  </td>
                  <td className="p-3.5 text-right font-mono text-slate-700">
                    {(m.precision * 100).toFixed(2)}%
                  </td>
                  <td className="p-3.5 text-right font-mono text-slate-700">
                    {(m.recall * 100).toFixed(2)}%
                  </td>
                  <td className="p-3.5 text-right font-mono text-slate-700">
                    {(m.f1_score * 100).toFixed(2)}%
                  </td>
                  <td className="p-3.5 text-right font-mono font-extrabold text-sky-700">
                    {m.roc_auc.toFixed(4)}
                  </td>
                  <td className="p-3.5 text-center">
                    {m.is_primary ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-300">
                        Primary (SHAP Explainer)
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Baseline Benchmark</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Confusion Matrix & ROC Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confusion Matrix */}
        <div className="civic-card p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">2. Decision Confusion Matrix</h3>
            <p className="text-xs text-slate-500">
              Primary model classification breakdown on test split ({totalEvaluated.toLocaleString()} samples)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
            {/* True Negative */}
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
              <span className="text-[11px] font-bold text-emerald-800 uppercase block">True Negative (TN)</span>
              <div className="text-2xl font-mono font-extrabold text-emerald-700 mt-1">
                {confusion_matrix.true_negative.toLocaleString()}
              </div>
              <p className="text-[11px] text-emerald-900 mt-0.5">Approved Correctly</p>
            </div>

            {/* False Positive */}
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <span className="text-[11px] font-bold text-red-800 uppercase block">False Positive (FP)</span>
              <div className="text-2xl font-mono font-extrabold text-red-700 mt-1">
                {confusion_matrix.false_positive.toLocaleString()}
              </div>
              <p className="text-[11px] text-red-900 mt-0.5">False Rejection (Type I)</p>
            </div>

            {/* False Negative */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <span className="text-[11px] font-bold text-amber-800 uppercase block">False Negative (FN)</span>
              <div className="text-2xl font-mono font-extrabold text-amber-700 mt-1">
                {confusion_matrix.false_negative.toLocaleString()}
              </div>
              <p className="text-[11px] text-amber-900 mt-0.5">False Approval (Type II)</p>
            </div>

            {/* True Positive */}
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg">
              <span className="text-[11px] font-bold text-sky-800 uppercase block">True Positive (TP)</span>
              <div className="text-2xl font-mono font-extrabold text-sky-700 mt-1">
                {confusion_matrix.true_positive.toLocaleString()}
              </div>
              <p className="text-[11px] text-sky-900 mt-0.5">Rejected Correctly</p>
            </div>
          </div>
        </div>

        {/* ROC Curve */}
        <div className="civic-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">3. Receiver Operating Characteristic (ROC)</h3>
              <p className="text-xs text-slate-500">True Positive Rate vs False Positive Rate (AUC = 0.941)</p>
            </div>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={roc_curve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="fpr" tick={{ fontSize: 10 }} label={{ value: 'False Positive Rate (FPR)', position: 'insideBottom', offset: -5, fontSize: 11 }} />
                <YAxis dataKey="tpr" tick={{ fontSize: 10 }} label={{ value: 'True Positive Rate (TPR)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip
                  formatter={(val: any) => [`${(val * 100).toFixed(1)}%`, 'Rate']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="tpr"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  dot={{ r: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Responsible AI Notice Callout */}
      <ResponsibleAINote text={responsible_ai_note} variant="warning" />
    </div>
  );
};
