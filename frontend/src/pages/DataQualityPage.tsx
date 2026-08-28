import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { Database, CheckCircle2, AlertTriangle, RefreshCw, ShieldCheck } from 'lucide-react';

export const DataQualityPage: React.FC = () => {
  const [quality, setQuality] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  const fetchQuality = async () => {
    try {
      setIsLoading(true);
      const data = await api.getDataQuality();
      setQuality(data);
    } catch (err) {
      console.error('Error fetching data quality:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuality();
  }, []);

  const handleRunScan = async () => {
    setIsScanning(true);
    await new Promise((r) => setTimeout(r, 800));
    await fetchQuality();
    setIsScanning(false);
  };

  if (isLoading || !quality) {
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
              Data Quality & Hygiene Audit
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              98.4% Clean Intake
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated schema validation, missing attribute scans, and outlier detection across ingested records.
          </p>
        </div>

        <button
          onClick={handleRunScan}
          disabled={isScanning}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-sky-400 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'Scanning Dataset...' : 'Run Data Quality Check'}</span>
        </button>
      </div>

      {/* Top Health Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="civic-card p-5">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Overall Quality Score</span>
          <div className="text-3xl font-extrabold font-mono text-emerald-600 mt-1">
            {quality.overall_health_score}%
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">High Civic Integrity</span>
        </div>

        <div className="civic-card p-5">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Total Records Scanned</span>
          <div className="text-3xl font-extrabold font-mono text-slate-900 mt-1">
            {quality.total_records?.toLocaleString()}
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">{quality.total_columns} Ingested Attributes</span>
        </div>

        <div className="civic-card p-5">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Missing Values Rate</span>
          <div className="text-3xl font-extrabold font-mono text-emerald-600 mt-1">
            {quality.missing_value_rate}%
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">0 Null Cells</span>
        </div>

        <div className="civic-card p-5">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Duplicate Records</span>
          <div className="text-3xl font-extrabold font-mono text-slate-900 mt-1">
            {quality.duplicate_record_count}
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">Unique Primary Keys</span>
        </div>
      </div>

      {/* Column Quality Matrix */}
      <div className="civic-card overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Attribute Schema & Hygiene Matrix</h3>
          <p className="text-xs text-slate-500">Field-level validation and distribution health</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Column Attribute</th>
                <th className="p-3.5">Data Type</th>
                <th className="p-3.5 text-right">Missing Count</th>
                <th className="p-3.5 text-right">Unique Values</th>
                <th className="p-3.5 text-right">Anomalies Detected</th>
                <th className="p-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {quality.columns?.map((c: any) => (
                <tr key={c.column_name} className="hover:bg-slate-50">
                  <td className="p-3.5 font-mono font-bold text-slate-800">{c.column_name}</td>
                  <td className="p-3.5 text-slate-600">{c.data_type}</td>
                  <td className="p-3.5 text-right font-mono text-slate-700">{c.missing_count}</td>
                  <td className="p-3.5 text-right font-mono text-slate-700">{c.unique_count}</td>
                  <td className="p-3.5 text-right font-mono font-bold text-amber-700">
                    {c.anomaly_count}
                  </td>
                  <td className="p-3.5 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        c.status === 'HEALTHY'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
