import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import { ZTestCard } from '../components/statistics/ZTestCard';
import { RiskBadge } from '../components/common/RiskBadge';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  ArrowLeft,
  MapPin,
  FileCheck2,
  AlertTriangle,
  TrendingUp,
  Users,
  Compass,
  FileText,
  Activity,
  ArrowRight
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

export const VillageDetailPage: React.FC = () => {
  const { villageName } = useParams<{ villageName: string }>();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const village = villageName ? decodeURIComponent(villageName) : 'Kovilpatti North';

  useEffect(() => {
    const fetchVillageDetail = async () => {
      try {
        setIsLoading(true);
        const res = await api.getVillageDetail(village);
        setData(res);
      } catch (err: any) {
        console.error('Error fetching village detail:', err);
        setError(err.message || `Failed to fetch records for ${village}`);
      } finally {
        setIsLoading(false);
      }
    };
    fetchVillageDetail();
  }, [village]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={8} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="civic-card p-8 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Village Records Not Found</h3>
        <p className="text-xs text-slate-500">{error || `No records found for ${village}`}</p>
        <Link to="/villages" className="text-xs font-bold text-sky-700 hover:underline">
          ← Return to Village Radar
        </Link>
      </div>
    );
  }

  const { overview, trend_monthly, officer_distribution, rejection_factors, statistical_test, recommended_actions } = data;
  const isElevated = overview.p_value < 0.05 && overview.diff_from_district > 0.15;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/villages"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Village Radar</span>
        </Link>

        {/* Generate RTI Action */}
        <Link
          to={`/rti-generator?village=${encodeURIComponent(overview.village)}&district=${encodeURIComponent(overview.district)}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm"
        >
          <FileCheck2 className="w-4 h-4 text-sky-400" />
          <span>Generate RTI Disparity Inquiry Report</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Hero Overview Card */}
      <div className={`civic-card p-6 border ${isElevated ? 'border-red-200 bg-red-50/20' : 'border-slate-200'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-red-600" />
                {overview.village}
              </span>
              <RiskBadge risk={overview.risk_level} />
            </div>
            <p className="text-xs text-slate-600">
              Jurisdiction: <strong>{overview.block}</strong>, District of <strong>{overview.district}</strong>
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>Avg. Transit Distance: <strong>{overview.avg_distance} km</strong></span>
              <span>Avg. Household Income: <strong>₹{overview.avg_income?.toLocaleString()}</strong></span>
            </div>
          </div>

          {/* Rejection Rate Card */}
          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-6 shrink-0">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Cluster Rejection Rate
              </span>
              <div className="text-3xl font-extrabold font-mono text-red-600">
                {(overview.rejection_rate * 100).toFixed(1)}%
              </div>
              <span className="text-[11px] text-slate-500">
                {overview.rejected_count} / {overview.total_applications} Denied
              </span>
            </div>

            <div className="border-l border-slate-100 pl-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                District Baseline
              </span>
              <div className="text-xl font-extrabold font-mono text-slate-700">
                {(overview.district_avg_rejection * 100).toFixed(1)}%
              </div>
              <span className="text-[11px] font-bold text-red-600 font-mono">
                +{(overview.diff_from_district * 100).toFixed(1)}% Elevation
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistical Hypothesis Test Proof */}
      <ZTestCard
        testResult={statistical_test}
        title={`Empirical Disparity Validation: ${overview.village} vs. ${overview.district} Baseline`}
      />

      {/* Monthly Rejection Spike Timeline */}
      <div className="civic-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Monthly Rejection Timeline & Spike Detection</h3>
            <p className="text-xs text-slate-500">
              Monitors seasonal or administrative surges in application rejection rates
            </p>
          </div>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend_monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 1]} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
              <Tooltip
                formatter={(val: any) => [`${(val * 100).toFixed(1)}%`, 'Rejection Rate']}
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
                dataKey="rejection_rate"
                name="Village Rejection Rate"
                stroke="#ef4444"
                strokeWidth={3}
                dot={{ r: 4, fill: '#ef4444' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Rejection Factors & Recommended Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rejection Factors */}
        <div className="civic-card p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Primary Rejection Obstacles In Cluster</h3>
          <div className="space-y-2.5">
            {rejection_factors.map((rf: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                <span className="font-semibold text-slate-800">{rf.factor}</span>
                <span className="font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  {rf.count} applications
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Actions */}
        <div className="civic-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Recommended Administrative Actions</h3>
          <div className="space-y-2">
            {recommended_actions.map((act: string, idx: number) => (
              <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-sky-50/60 border border-sky-200 text-xs text-sky-950">
                <span className="w-5 h-5 rounded-full bg-sky-200 text-sky-800 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed font-medium">{act}</span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              to={`/applications?village=${encodeURIComponent(overview.village)}`}
              className="text-xs font-bold text-sky-700 hover:underline flex items-center gap-1"
            >
              <span>View all {overview.total_applications} applications in this village</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <ResponsibleAINote />
    </div>
  );
};
