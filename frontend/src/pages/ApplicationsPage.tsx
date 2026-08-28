import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { Application } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { RiskBadge } from '../components/common/RiskBadge';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  SlidersHorizontal,
  FileCheck2,
  HelpCircle
} from 'lucide-react';

export const ApplicationsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [villageFilter, setVillageFilter] = useState(searchParams.get('village') || '');
  const [decisionFilter, setDecisionFilter] = useState(searchParams.get('decision') || '');
  const [schemeFilter, setSchemeFilter] = useState(searchParams.get('scheme') || '');
  const [riskFilter, setRiskFilter] = useState(searchParams.get('risk') || '');
  const [isLoading, setIsLoading] = useState(true);

  const fetchApps = async () => {
    try {
      setIsLoading(true);
      const res = await api.getApplications({
        page,
        page_size: pageSize,
        search: search || undefined,
        village: villageFilter || undefined,
        decision: decisionFilter || undefined,
        scheme_type: schemeFilter || undefined,
        risk_flag: riskFilter || undefined,
      });
      setApplications(res.items);
      setTotal(res.total);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [page, villageFilter, decisionFilter, schemeFilter, riskFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchApps();
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Welfare Applications Grid
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Search and inspect decision attributions across {total.toLocaleString()} ingested records
          </p>
        </div>

        {/* Flagship Case Button */}
        <Link
          to="/applications/WL-2026-004281"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold hover:bg-sky-100 transition-colors"
        >
          <FileCheck2 className="w-4 h-4 text-sky-600" />
          <span>Flagship Case: WL-2026-004281</span>
        </Link>
      </div>

      {/* Filter Controls Bar */}
      <div className="civic-card p-4 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Application ID (e.g. WL-2026-004281), Village, Scheme..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500 focus:bg-white transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors shrink-0"
          >
            Search Grid
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" /> Filters:
          </span>

          <select
            value={decisionFilter}
            onChange={(e) => { setDecisionFilter(e.target.value); setPage(1); }}
            className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
          >
            <option value="">All Decisions</option>
            <option value="APPROVED">Approved Only</option>
            <option value="REJECTED">Rejected Only</option>
          </select>

          <select
            value={schemeFilter}
            onChange={(e) => { setSchemeFilter(e.target.value); setPage(1); }}
            className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
          >
            <option value="">All Schemes</option>
            <option value="Rural Housing Support Scheme">Rural Housing Support Scheme</option>
            <option value="Senior Citizen Pension Aid">Senior Citizen Pension Aid</option>
            <option value="Smallholder Crop Insurance Subsidy">Smallholder Crop Insurance</option>
            <option value="National Food Security Card (BPL)">Food Security (BPL)</option>
            <option value="Girl Child Higher Education Grant">Girl Child Education</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }}
            className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
          >
            <option value="">All Risk Flags</option>
            <option value="HIGH_DISPARITY">High Disparity</option>
            <option value="LOW_CONFIDENCE">Low Confidence</option>
            <option value="DATA_ANOMALY">Data Anomaly</option>
            <option value="NORMAL">Normal</option>
          </select>

          {(decisionFilter || schemeFilter || riskFilter || search) && (
            <button
              onClick={() => {
                setSearch('');
                setDecisionFilter('');
                setSchemeFilter('');
                setRiskFilter('');
                setPage(1);
              }}
              className="text-xs text-red-600 hover:text-red-800 font-semibold px-2 py-1"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Applications Table */}
      <div className="civic-card overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <LoadingSkeleton rows={10} />
          </div>
        ) : applications.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p className="text-sm font-semibold">No applications found matching query.</p>
            <p className="text-xs mt-1">Try clearing filters or searching another ID.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Application ID</th>
                  <th className="p-3.5">Village & District</th>
                  <th className="p-3.5">Welfare Scheme</th>
                  <th className="p-3.5 text-right">Income</th>
                  <th className="p-3.5 text-right">Doc. Completeness</th>
                  <th className="p-3.5 text-center">Decision</th>
                  <th className="p-3.5 text-center">Risk Flag</th>
                  <th className="p-3.5 text-right">Attribution Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {applications.map((app) => (
                  <tr key={app.application_id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-slate-900">
                      <Link
                        to={`/applications/${app.application_id}`}
                        className="text-sky-700 hover:underline hover:text-sky-900"
                      >
                        {app.application_id}
                      </Link>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800">{app.village}</div>
                      <div className="text-[11px] text-slate-400">{app.district}</div>
                    </td>
                    <td className="p-3.5 font-medium text-slate-700">
                      {app.scheme_type}
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-800">
                      ₹{app.income.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold">
                      <span className={app.document_completeness < 0.70 ? 'text-amber-600' : 'text-slate-800'}>
                        {Math.round(app.document_completeness * 100)}%
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <StatusBadge status={app.decision} probability={app.decision_score} size="sm" />
                    </td>
                    <td className="p-3.5 text-center">
                      <RiskBadge risk={app.risk_flag} />
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/applications/${app.application_id}`}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-sky-700 transition-colors"
                          title="Explain with SHAP"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/why-simulator?appId=${app.application_id}`}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-amber-700 transition-colors"
                          title="Why Simulator"
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="text-slate-500">
            Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total.toLocaleString()} records
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded border border-slate-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono font-bold text-slate-700">
              Page {page} of {totalPages || 1}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
              className="p-1.5 rounded border border-slate-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
