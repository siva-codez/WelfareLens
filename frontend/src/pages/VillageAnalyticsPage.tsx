import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { VillageStatistic } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import {
  MapPin,
  Search,
  Filter,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  FileCheck2,
  Scale
} from 'lucide-react';

export const VillageAnalyticsPage: React.FC = () => {
  const [villages, setVillages] = useState<VillageStatistic[]>([]);
  const [districtFilter, setDistrictFilter] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadVillages = async () => {
      try {
        setIsLoading(true);
        const data = await api.getAllVillages({
          district: districtFilter || undefined,
          risk_level: riskFilter || undefined,
        });
        setVillages(data);
      } catch (err) {
        console.error('Error fetching village statistics:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadVillages();
  }, [districtFilter, riskFilter]);

  const filteredVillages = villages.filter(
    (v) =>
      v.village.toLowerCase().includes(search.toLowerCase()) ||
      v.district.toLowerCase().includes(search.toLowerCase()) ||
      v.block.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Village Anomaly Radar & Geographic Disparities
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200">
              Anomaly Detector Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Statistical scanning of 48 village clusters against district rejection baselines
          </p>
        </div>

        {/* Flagship Kovilpatti shortcut */}
        <Link
          to="/villages/Kovilpatti%20North"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-red-50 text-red-800 border border-red-200 text-xs font-bold hover:bg-red-100 transition-colors"
        >
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>Flagship Anomaly: Kovilpatti North (71.2%)</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="civic-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter village cluster by name, district, or block..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500"
          />
        </div>

        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none"
        >
          <option value="">All Districts</option>
          <option value="Thoothukudi">Thoothukudi</option>
          <option value="Madurai">Madurai</option>
          <option value="Tirunelveli">Tirunelveli</option>
          <option value="Coimbatore">Coimbatore</option>
        </select>

        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none"
        >
          <option value="">All Risk Tiers</option>
          <option value="HIGH CONCERN">High Concern Only</option>
          <option value="MODERATE">Moderate Risk</option>
          <option value="LOW">Low / Standard</option>
        </select>
      </div>

      {/* Villages Table */}
      <div className="civic-card overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <LoadingSkeleton rows={10} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Village Cluster</th>
                  <th className="p-3.5">District & Block</th>
                  <th className="p-3.5 text-right">Sample Size</th>
                  <th className="p-3.5 text-right">Rejection Rate</th>
                  <th className="p-3.5 text-right">District Baseline</th>
                  <th className="p-3.5 text-right">Disparity (Δ)</th>
                  <th className="p-3.5 text-center">Z-Score & p-value</th>
                  <th className="p-3.5 text-center">Risk Status</th>
                  <th className="p-3.5 text-right">Investigation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredVillages.map((v) => {
                  const isSig = v.p_value < 0.05;
                  const isHigh = v.risk_level === 'HIGH CONCERN';

                  return (
                    <tr key={v.village} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3.5 font-bold text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <Link
                          to={`/villages/${encodeURIComponent(v.village)}`}
                          className="hover:text-sky-700 hover:underline"
                        >
                          {v.village}
                        </Link>
                      </td>
                      <td className="p-3.5 text-slate-600">
                        {v.district} <span className="text-slate-400">({v.block})</span>
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-700">
                        {v.total_applications} apps
                      </td>
                      <td className="p-3.5 text-right font-mono font-extrabold text-red-600">
                        {(v.rejection_rate * 100).toFixed(1)}%
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-600">
                        {(v.district_avg_rejection * 100).toFixed(1)}%
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-red-700">
                        {v.diff_from_district > 0 ? '+' : ''}
                        {(v.diff_from_district * 100).toFixed(1)}%
                      </td>
                      <td className="p-3.5 text-center font-mono">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            isSig
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          z = {v.z_score.toFixed(2)}, p = {v.p_value < 0.001 ? '< 0.001' : v.p_value.toFixed(3)}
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
                          <span>Deep Dive</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ResponsibleAINote />
    </div>
  );
};
