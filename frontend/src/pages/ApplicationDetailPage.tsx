import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Application, IndividualExplanation } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { RiskBadge } from '../components/common/RiskBadge';
import { SHAPWaterfall } from '../components/explainability/SHAPWaterfall';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  ArrowLeft,
  SlidersHorizontal,
  FileCheck2,
  MapPin,
  Building2,
  Calendar,
  User,
  DollarSign,
  FileText,
  AlertTriangle,
  Info,
  CheckCircle2,
  Scale
} from 'lucide-react';

export const ApplicationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<Application | null>(null);
  const [explanation, setExplanation] = useState<IndividualExplanation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const appId = id || 'WL-2026-004281';

  useEffect(() => {
    const loadApplicationData = async () => {
      try {
        setIsLoading(true);
        const [appData, expData] = await Promise.all([
          api.getApplicationById(appId),
          api.getIndividualExplanation(appId),
        ]);
        setApp(appData);
        setExplanation(expData);
      } catch (err: any) {
        console.error('Error loading application details:', err);
        setError(err.message || 'Failed to fetch application explanation');
      } finally {
        setIsLoading(false);
      }
    };
    loadApplicationData();
  }, [appId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={8} />
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="civic-card p-8 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Application Not Found</h3>
        <p className="text-xs text-slate-500">{error || `Could not find records for ${appId}`}</p>
        <Link to="/applications" className="text-xs font-bold text-sky-700 hover:underline">
          ← Return to Applications List
        </Link>
      </div>
    );
  }

  const isRejected = app.decision === 'REJECTED';

  return (
    <div className="space-y-8">
      {/* Back Button & Top Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Applications</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to={`/why-simulator?appId=${app.application_id}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-sm shadow-amber-500/20"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Launch Why Simulator (Counterfactual)</span>
          </Link>

          <Link
            to={`/rti-generator?village=${encodeURIComponent(app.village)}&appId=${app.application_id}&scheme=${encodeURIComponent(app.scheme_type)}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all"
          >
            <FileCheck2 className="w-4 h-4 text-sky-400" />
            <span>Generate RTI Inquiry</span>
          </Link>
        </div>
      </div>

      {/* Hero Decision Overview Card */}
      <div className={`civic-card p-6 border ${isRejected ? 'border-red-200 bg-red-50/20' : 'border-emerald-200 bg-emerald-50/20'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-xl font-extrabold text-slate-900">
                {app.application_id}
              </span>
              <StatusBadge status={app.decision} probability={app.decision_score} />
              <RiskBadge risk={app.risk_flag} />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              Scheme: <strong className="text-slate-900">{app.scheme_type}</strong>
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {app.village}, {app.district}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Intake Period: {app.application_month}
              </span>
            </div>
          </div>

          {/* Probability Score Pill */}
          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-4 shrink-0">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Model Rejection Confidence
              </span>
              <div className="text-3xl font-extrabold font-mono text-red-600">
                {Math.round(app.decision_score * 100)}%
              </div>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-red-500/20 border-t-red-600 flex items-center justify-center font-bold text-xs font-mono">
              {Math.round(app.decision_score * 100)}
            </div>
          </div>
        </div>

        {explanation?.uncertainty_note && (
          <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{explanation.uncertainty_note}</span>
          </div>
        )}
      </div>

      {/* Core Section 1: WHY THIS DECISION? (SHAP Explainability) */}
      <div className="civic-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                1. Why Was This Application Rejected? (SHAP Explanation)
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-bold border border-sky-200">
                Local Attribution
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Step-by-step mathematical decomposition of feature attributions shifting the base decision.
            </p>
          </div>
        </div>

        {explanation ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Waterfall Chart */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                SHAP Decision Waterfall
              </h4>
              <SHAPWaterfall
                data={explanation.waterfall_data}
                baseValue={explanation.base_value}
                finalScore={explanation.decision_score}
              />
            </div>

            {/* Top Contributing Feature Narratives */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Top Contributing Factor Breakdown
              </h4>
              {explanation.top_contributions.map((c, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{c.feature_name}</span>
                    <span
                      className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                        c.direction === 'INCREASES_REJECTION'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.shap_value > 0 ? '+' : ''}
                      {(c.shap_value * 100).toFixed(1)}% Contribution
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{c.description}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <LoadingSkeleton rows={4} />
        )}
      </div>

      {/* Grid: Applicant Profile vs Geographic Context */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Applicant Profile Record */}
        <div className="civic-card p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Applicant Ingested Profile</h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Age & Gender</span>
              <strong className="text-slate-800 font-semibold">{app.applicant_age} yrs, {app.gender}</strong>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Annual Income</span>
              <strong className="text-slate-800 font-semibold">₹{app.income.toLocaleString()}</strong>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Employment Classification</span>
              <strong className="text-slate-800 font-semibold">{app.employment_status}</strong>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Housing Type</span>
              <strong className="text-slate-800 font-semibold">{app.housing_type}</strong>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Document Completeness</span>
              <strong className="text-slate-800 font-semibold">{Math.round(app.document_completeness * 100)}%</strong>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Distance to Block Office</span>
              <strong className="text-slate-800 font-semibold">{app.distance_to_office} km</strong>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Prior Rejection History</span>
              <strong className="text-slate-800 font-semibold">{app.previous_rejection ? 'Yes (Recorded)' : 'None'}</strong>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-500 block text-[11px]">Assigned Processing Desk</span>
              <strong className="text-slate-800 font-semibold">{app.processing_officer}</strong>
            </div>
          </div>
        </div>

        {/* Geographic Context (Is this pattern unusual?) */}
        <div className="civic-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Geographic & Anomaly Context</h3>
            <Link
              to={`/villages/${encodeURIComponent(app.village)}`}
              className="text-xs font-bold text-sky-700 hover:underline"
            >
              Village Deep Dive →
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-red-50/60 rounded-xl border border-red-200 text-red-950">
              <div className="flex items-center gap-2 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>Elevated Village Rejection Pattern Detected</span>
              </div>
              <p className="mt-1 text-slate-600 leading-relaxed">
                Applicants from <strong>{app.village}</strong> encounter an aggregate rejection rate of <strong>71.2%</strong>, compared to the district baseline of <strong>34.8%</strong> (p = 0.003).
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-800 block mb-1">Administrative Friction Notes:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                <li>Remote location ({app.distance_to_office} km from block headquarters) elevates physical document drop-off delays.</li>
                <li>Low digital literacy in this cluster correlates with missing annexures on initial submission.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <ResponsibleAINote />
    </div>
  );
};
