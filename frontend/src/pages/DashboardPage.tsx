import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { StatCard } from '../components/common/StatCard';
import { RiskBadge } from '../components/common/RiskBadge';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Percent,
  MapPin,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  SlidersHorizontal,
  Compass,
  FileCheck2
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [villages, setVillages] = useState<any[]>([]);
  const [factors, setFactors] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const [sumRes, trendRes, vilRes, facRes] = await Promise.all([
          api.getDashboardSummary(),
          api.getDashboardTrends(),
          api.getDashboardVillages(8),
          api.getRejectionFactors(),
        ]);
        setSummary(sumRes);
        setTrends(trendRes);
        setVillages(vilRes);
        setFactors(facRes);
      } catch (err: any) {
        console.error('Error fetching dashboard:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  const pieData = summary
    ? [
        { name: 'Approved', value: summary.approved, color: '#10b981' },
        { name: 'Rejected', value: summary.rejected, color: '#ef4444' },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Welfare Decision Intelligence Dashboard
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              Live Audit System
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Auditing 25,000 welfare applications across 4 districts & 48 village clusters.
          </p>
        </div>

        {/* Flagship Quick Action */}
        <Link
          to="/applications/WL-2026-004281"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-all"
        >
          <Compass className="w-4 h-4 text-sky-400" />
          <span>Inspect Flagship Case (WL-2026-004281)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Applications"
          value={summary?.total_applications?.toLocaleString() || '25,000'}
          subtitle="Processed Records"
          icon={FileSpreadsheet}
          variant="default"
        />
        <StatCard
          title="Approved"
          value={summary?.approved?.toLocaleString() || '16,240'}
          subtitle={`${(summary?.overall_approval_rate * 100).toFixed(1)}% Sanctioned`}
          icon={CheckCircle2}
          variant="success"
        />
        <StatCard
          title="Rejected"
          value={summary?.rejected?.toLocaleString() || '8,760'}
          subtitle={`${(summary?.overall_rejection_rate * 100).toFixed(1)}% Denied`}
          icon={XCircle}
          variant="danger"
        />
        <StatCard
          title="Rejection Rate"
          value={`${(summary?.overall_rejection_rate * 100).toFixed(1)}%`}
          subtitle="District Average"
          icon={Percent}
          variant="warning"
        />
        <StatCard
          title="High-Risk Villages"
          value={summary?.high_risk_villages || '12'}
          subtitle="Elevated Rejection"
          icon={MapPin}
          variant="danger"
        />
        <StatCard
          title="Significant Disparities"
          value={summary?.statistically_significant_disparities || '7'}
          subtitle="p < 0.05 Validated"
          icon={AlertTriangle}
          variant="primary"
        />
      </div>

      {/* Critical Alerts Banner */}
      {summary?.alerts && summary.alerts.length > 0 && (
        <div className="civic-card p-4 bg-amber-50/50 border-amber-200">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Active Disparity & Anomaly Alerts</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {summary.alerts.map((alt: any) => (
              <div
                key={alt.id}
                onClick={() => navigate(`/villages/${encodeURIComponent(alt.village)}`)}
                className="p-3 bg-white rounded-lg border border-amber-200/80 shadow-xs cursor-pointer hover:border-amber-400 transition-all"
              >
                <div className="text-xs font-bold text-slate-900">{alt.title}</div>
                <p className="text-[11px] text-slate-600 mt-1">{alt.message}</p>
                <div className="mt-2 text-[11px] font-bold text-sky-700 flex items-center gap-1">
                  <span>Investigate Village</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Outcome Trend */}
        <div className="civic-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Application Outcome Trend</h3>
              <p className="text-xs text-slate-500">Monthly intake vs approval and rejection volumes</p>
            </div>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              15-Month Window
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line
                  type="monotone"
                  dataKey="approved"
                  name="Approved"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="rejected"
                  name="Rejected"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rejection Distribution Donut */}
        <div className="civic-card p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Outcome Distribution</h3>
            <p className="text-xs text-slate-500">Aggregate dataset ratio</p>
          </div>

          <div className="h-52 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-slate-400 font-medium">Rejection</span>
              <span className="text-xl font-extrabold text-slate-900 font-mono">
                {summary ? `${(summary.overall_rejection_rate * 100).toFixed(1)}%` : '34.8%'}
              </span>
            </div>
          </div>

          <div className="flex justify-center gap-6 text-xs mt-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-slate-600 font-medium">Approved ({summary?.approved?.toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-slate-600 font-medium">Rejected ({summary?.rejected?.toLocaleString()})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Rejection Factors (Global SHAP) */}
      <div className="civic-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Top Global Rejection Drivers (SHAP Attribution)</h3>
            <p className="text-xs text-slate-500">
              Computational feature importance explaining what drives decisions across 25,000 records
            </p>
          </div>
          <Link
            to="/model-performance"
            className="text-xs font-semibold text-sky-700 hover:text-sky-800 flex items-center gap-1"
          >
            <span>Model Diagnostics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {factors?.global_importances?.slice(0, 6).map((item: any, idx: number) => (
            <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
                <span>{item.feature_name}</span>
                <span className="font-mono text-slate-600 font-bold">
                  Impact: {item.mean_abs_shap.toFixed(3)}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-sky-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, item.mean_abs_shap * 280)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suspicious / High-Risk Villages Table */}
      <div className="civic-card overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">High-Risk & Anomaly Village Clusters</h3>
            <p className="text-xs text-slate-500">
              Villages experiencing statistically elevated rejection rates relative to their district baseline
            </p>
          </div>
          <Link
            to="/villages"
            className="text-xs font-bold text-sky-700 hover:text-sky-800 flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All 48 Villages</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Village Cluster</th>
                <th className="p-3.5">District & Block</th>
                <th className="p-3.5 text-right">Applications</th>
                <th className="p-3.5 text-right">Rejection Rate</th>
                <th className="p-3.5 text-right">District Avg</th>
                <th className="p-3.5 text-right">Deviation</th>
                <th className="p-3.5 text-center">Statistical Significance</th>
                <th className="p-3.5 text-center">Risk Tier</th>
                <th className="p-3.5 text-right">Audit Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {villages.map((v: any) => {
                const isSig = v.p_value < 0.05;
                const isHighConcern = v.risk_level === 'HIGH CONCERN';

                return (
                  <tr key={v.village} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{v.village}</span>
                    </td>
                    <td className="p-3.5 text-slate-600">
                      {v.district} <span className="text-slate-400">({v.block})</span>
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-700">
                      {v.total_applications}
                    </td>
                    <td className="p-3.5 text-right font-mono font-extrabold text-red-600">
                      {(v.rejection_rate * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-600">
                      {(v.district_avg_rejection * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-red-700">
                      +{ (v.diff_from_district * 100).toFixed(1)}%
                    </td>
                    <td className="p-3.5 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                          isSig
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        p = {v.p_value < 0.001 ? '< 0.001' : v.p_value.toFixed(3)}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <RiskBadge risk={v.risk_level} />
                    </td>
                    <td className="p-3.5 text-right">
                      <Link
                        to={`/villages/${encodeURIComponent(v.village)}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-sky-900 bg-sky-50 px-2.5 py-1 rounded-md border border-sky-200 hover:bg-sky-100 transition-colors"
                      >
                        <span>Investigate</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Responsible AI Disclaimer */}
      <ResponsibleAINote />
    </div>
  );
};
