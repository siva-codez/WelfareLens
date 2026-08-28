import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { AuditLog } from '../types';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { History, ShieldCheck, Filter, UserCheck, Clock } from 'lucide-react';

export const AuditLogPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [actionFilter, setActionFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setIsLoading(true);
        const res = await api.getAuditLogs(50, actionFilter || undefined);
        setLogs(res);
      } catch (err) {
        console.error('Error fetching audit logs:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, [actionFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Immutable Governance & Audit Trail
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
              Audit Integrity
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographic and timestamped trail of all citizen and auditor inquiries across the system.
          </p>
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 font-semibold focus:outline-none"
        >
          <option value="">All Audited Actions</option>
          <option value="Viewed Application">Viewed Application</option>
          <option value="Ran SHAP Explanation">Ran SHAP Explanation</option>
          <option value="Ran Fairness Audit">Ran Fairness Audit</option>
          <option value="Generated RTI Report">Generated RTI Report</option>
          <option value="Ran Counterfactual Simulation">Counterfactual Simulation</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="civic-card overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <LoadingSkeleton rows={8} />
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p className="text-sm font-semibold">No audit logs found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Timestamp (UTC)</th>
                  <th className="p-3.5">Actor / User</th>
                  <th className="p-3.5">Audited Action</th>
                  <th className="p-3.5">Target Entity ID</th>
                  <th className="p-3.5">Audit Narrative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white font-sans">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="p-3.5 font-mono text-slate-500 text-[11px] flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{new Date(l.timestamp).toLocaleString()}</span>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-800">
                      {l.user_email}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                        {l.action}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-slate-900">
                      {l.target_id || '--'}
                    </td>
                    <td className="p-3.5 text-slate-600 text-[11px]">
                      {l.details || '--'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
