import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { Users2, AlertTriangle, CheckCircle2, Clock, Info } from 'lucide-react';

export const OfficerAuditPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOfficerData = async () => {
      try {
        setIsLoading(true);
        const res = await api.getOfficerAudit();
        setData(res);
      } catch (err) {
        console.error('Error fetching officer audit:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOfficerData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={6} />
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
              Officer & Process Queue Audit
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
              Operational Review
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluates desk processing volumes, queue wait times, and decision variance across administrative desks.
          </p>
        </div>
      </div>

      {/* Officers Table */}
      <div className="civic-card overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Desk & Officer Operational Distribution</h3>
          <p className="text-xs text-slate-500">
            Department Baseline Rejection: <strong className="font-mono text-slate-800">{(data?.department_baseline_rejection * 100).toFixed(1)}%</strong>
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Processing Desk / Officer</th>
                <th className="p-3.5 text-right">Total Processed</th>
                <th className="p-3.5 text-right">Sanctioned (Approved)</th>
                <th className="p-3.5 text-right">Rejected</th>
                <th className="p-3.5 text-right">Rejection Rate</th>
                <th className="p-3.5 text-right">Avg. Delay</th>
                <th className="p-3.5 text-center">Process Status</th>
                <th className="p-3.5">Operational Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {data?.officers?.map((o: any) => {
                const isReview = o.review_status === 'PATTERN_REQUIRES_REVIEW';

                return (
                  <tr key={o.officer_name} className="hover:bg-slate-50">
                    <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                      <Users2 className="w-4 h-4 text-slate-400" />
                      <span>{o.officer_name}</span>
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-700">
                      {o.total_processed.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono text-emerald-700 font-bold">
                      {o.approved_count.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono text-red-600 font-bold">
                      {o.rejected_count.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono font-extrabold text-slate-900">
                      {(o.rejection_rate * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-600">
                      {o.avg_processing_delay_days} days
                    </td>
                    <td className="p-3.5 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isReview
                            ? 'bg-amber-50 text-amber-800 border-amber-300'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {o.review_status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600 text-[11px] max-w-xs">
                      {o.review_note}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ResponsibleAINote text={data?.guidance_note} />
    </div>
  );
};
