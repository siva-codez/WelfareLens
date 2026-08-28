import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import { Application, CounterfactualResult } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import {
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  TrendingDown,
  TrendingUp,
  FileCheck2,
  Info
} from 'lucide-react';

export const WhySimulatorPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const appIdParam = searchParams.get('appId') || 'WL-2026-004281';

  const [applicationId, setApplicationId] = useState(appIdParam);
  const [app, setApp] = useState<Application | null>(null);
  
  // Controllable Simulator State
  const [docCompleteness, setDocCompleteness] = useState<number>(0.62);
  const [income, setIncome] = useState<number>(142000);
  const [distance, setDistance] = useState<number>(34.5);
  const [delayDays, setDelayDays] = useState<number>(28);
  const [familySize, setFamilySize] = useState<number>(4);
  const [prevRejection, setPrevRejection] = useState<boolean>(true);

  // Simulation result
  const [simResult, setSimResult] = useState<CounterfactualResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Load application baseline
  useEffect(() => {
    const loadBaseApp = async () => {
      try {
        const data = await api.getApplicationById(applicationId);
        setApp(data);
        setDocCompleteness(data.document_completeness);
        setIncome(data.income);
        setDistance(data.distance_to_office);
        setDelayDays(data.application_delay_days);
        setFamilySize(data.family_size);
        setPrevRejection(data.previous_rejection);
      } catch (err) {
        console.error('Could not load base application:', err);
      }
    };
    loadBaseApp();
  }, [applicationId]);

  // Recalculate simulation whenever controllable sliders change
  const runSimulation = async () => {
    if (!app) return;
    try {
      setIsSimulating(true);
      const res = await api.runCounterfactual({
        application_id: app.application_id,
        features: {
          applicant_age: app.applicant_age,
          gender: app.gender,
          income: app.income,
          family_size: app.family_size,
          employment_status: app.employment_status,
          education_level: app.education_level,
          disability_status: app.disability_status,
          land_ownership: app.land_ownership,
          housing_type: app.housing_type,
          bank_account: app.bank_account,
          aadhaar_verified: app.aadhaar_verified,
          document_completeness: app.document_completeness,
          previous_benefit: app.previous_benefit,
          scheme_type: app.scheme_type,
          application_delay_days: app.application_delay_days,
          village: app.village,
          district: app.district,
          block: app.block,
          distance_to_office: app.distance_to_office,
          digital_literacy: app.digital_literacy,
          previous_rejection: app.previous_rejection,
        },
        modified_features: {
          document_completeness: docCompleteness,
          income: income,
          distance_to_office: distance,
          application_delay_days: delayDays,
          family_size: familySize,
          previous_rejection: prevRejection,
        },
      });
      setSimResult(res);
    } catch (err) {
      console.error('Counterfactual calculation error:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [app, docCompleteness, income, distance, delayDays, familySize, prevRejection]);

  const resetToOriginal = () => {
    if (!app) return;
    setDocCompleteness(app.document_completeness);
    setIncome(app.income);
    setDistance(app.distance_to_office);
    setDelayDays(app.application_delay_days);
    setFamilySize(app.family_size);
    setPrevRejection(app.previous_rejection);
  };

  const applyOptimalPreset = () => {
    setDocCompleteness(0.95);
    setDelayDays(5);
    setPrevRejection(false);
  };

  const isFlipped = simResult?.outcome_changed;
  const isNowApproved = simResult?.simulated_decision === 'APPROVED';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Why Simulator (Counterfactual Engine)
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
              Interactive Scenario Lab
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Test how modifying controllable application parameters alters the mathematical decision prediction.
          </p>
        </div>

        {/* Application Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Case ID:</label>
          <input
            type="text"
            value={applicationId}
            onChange={(e) => setApplicationId(e.target.value)}
            className="px-3 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500 w-36"
            placeholder="WL-2026-004281"
          />
        </div>
      </div>

      {/* Side-by-Side Comparison Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CURRENT APPLICATION (ORIGINAL) */}
        <div className="civic-card p-6 border-slate-200 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Baseline Ingested State
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Original Application ({app?.application_id || 'WL-2026-004281'})
              </h3>
            </div>
            <StatusBadge
              status={simResult?.original_decision || 'REJECTED'}
              probability={simResult?.original_probability || 0.82}
            />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Document Completeness:</span>
              <strong className="font-mono text-slate-800">
                {app ? `${Math.round(app.document_completeness * 100)}%` : '62%'}
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Annual Household Income:</span>
              <strong className="font-mono text-slate-800">
                ₹{app ? app.income.toLocaleString() : '142,000'}
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Transit Distance:</span>
              <strong className="font-mono text-slate-800">
                {app ? app.distance_to_office : '34.5'} km
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Processing Queue Delay:</span>
              <strong className="font-mono text-slate-800">
                {app ? app.application_delay_days : '28'} days
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Prior Rejection History:</span>
              <strong className="font-mono text-slate-800">
                {app?.previous_rejection ? 'Recorded' : 'None'}
              </strong>
            </div>
          </div>

          {/* Large Rejection Gauge */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-500 block">Baseline Rejection Likelihood</span>
              <span className="text-2xl font-mono font-extrabold text-red-600">
                {simResult ? `${Math.round(simResult.original_probability * 100)}%` : '82%'}
              </span>
            </div>
            <XCircle className="w-8 h-8 text-red-400" />
          </div>
        </div>

        {/* SIMULATED APPLICATION (COUNTERFACTUAL) */}
        <div
          className={`civic-card p-6 border transition-all ${
            isNowApproved
              ? 'border-emerald-300 bg-emerald-50/20 shadow-md shadow-emerald-500/5'
              : 'border-amber-200 bg-amber-50/20'
          } space-y-4`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                Simulated Outcome Prediction
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Counterfactual Scenario
              </h3>
            </div>
            <StatusBadge
              status={simResult?.simulated_decision || 'APPROVED'}
              probability={simResult?.simulated_probability || 0.38}
            />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Simulated Completeness:</span>
              <strong className={`font-mono ${docCompleteness !== app?.document_completeness ? 'text-sky-700 font-extrabold' : 'text-slate-800'}`}>
                {Math.round(docCompleteness * 100)}%
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Simulated Income:</span>
              <strong className={`font-mono ${income !== app?.income ? 'text-sky-700 font-extrabold' : 'text-slate-800'}`}>
                ₹{income.toLocaleString()}
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Simulated Distance:</span>
              <strong className={`font-mono ${distance !== app?.distance_to_office ? 'text-sky-700 font-extrabold' : 'text-slate-800'}`}>
                {distance} km
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Simulated Queue Delay:</span>
              <strong className={`font-mono ${delayDays !== app?.application_delay_days ? 'text-sky-700 font-extrabold' : 'text-slate-800'}`}>
                {delayDays} days
              </strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Prior Rejection Status:</span>
              <strong className={`font-mono ${prevRejection !== app?.previous_rejection ? 'text-sky-700 font-extrabold' : 'text-slate-800'}`}>
                {prevRejection ? 'Recorded' : 'Cleared / First-Time'}
              </strong>
            </div>
          </div>

          {/* Large Simulated Output Score */}
          <div
            className={`p-4 rounded-xl border flex items-center justify-between ${
              isNowApproved
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div>
              <span className="text-[11px] text-slate-600 block">
                {isNowApproved ? 'Predicted Approval Score' : 'Predicted Rejection Likelihood'}
              </span>
              <span
                className={`text-2xl font-mono font-extrabold ${
                  isNowApproved ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {simResult
                  ? isNowApproved
                    ? `${Math.round((1 - simResult.simulated_probability) * 100)}% Approval`
                    : `${Math.round(simResult.simulated_probability * 100)}% Rejection`
                  : '62% Approval'}
              </span>
            </div>
            {isNowApproved ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            ) : (
              <XCircle className="w-8 h-8 text-amber-600" />
            )}
          </div>
        </div>
      </div>

      {/* Structured Counterfactual Narrative Box */}
      {simResult && (
        <div
          className={`civic-card p-5 border ${
            isFlipped
              ? 'border-emerald-200 bg-emerald-50/40 text-emerald-950'
              : 'border-slate-200 bg-slate-50/60 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4 text-sky-600" />
            <span>Counterfactual Causal Finding</span>
          </div>
          <p className="text-sm font-semibold leading-relaxed">
            {simResult.narrative_explanation}
          </p>

          {/* Feature Deltas */}
          {simResult.changed_features.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-200/60">
              {simResult.changed_features.map((f, i) => (
                <span
                  key={i}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium border flex items-center gap-1.5 ${
                    f.impact === 'POSITIVE_CONTRIBUTION'
                      ? 'bg-emerald-100/70 text-emerald-900 border-emerald-300'
                      : 'bg-red-100/70 text-red-900 border-red-300'
                  }`}
                >
                  {f.impact === 'POSITIVE_CONTRIBUTION' ? (
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <TrendingUp className="w-3.5 h-3.5 text-red-700" />
                  )}
                  <span>
                    <strong>{f.label}:</strong> {f.original_value} → {f.simulated_value}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Interactive Controllable Factors Control Panel */}
      <div className="civic-card p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Modify Controllable Factors (Sliders)
            </h3>
            <p className="text-xs text-slate-500">
              Drag sliders to adjust application documentation quality, administrative delays, and economic parameters.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={applyOptimalPreset}
              className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 text-xs font-bold transition-colors flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply Approval Remedy Preset</span>
            </button>
            <button
              onClick={resetToOriginal}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Document Completeness Slider */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-800">1. Document Completeness</span>
              <span className="font-mono font-bold text-sky-700">{Math.round(docCompleteness * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="1.00"
              step="0.02"
              value={docCompleteness}
              onChange={(e) => setDocCompleteness(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <p className="text-[11px] text-slate-500">
              Represents submitted certificates, land records, and identity match clarity.
            </p>
          </div>

          {/* Annual Household Income Slider */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-800">2. Annual Household Income</span>
              <span className="font-mono font-bold text-sky-700">₹{income.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="15000"
              max="300000"
              step="5000"
              value={income}
              onChange={(e) => setIncome(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <p className="text-[11px] text-slate-500">
              Evaluated against scheme BPL cutoffs (₹120,000 threshold).
            </p>
          </div>

          {/* Transit Distance Slider */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-800">3. Distance to Block Office</span>
              <span className="font-mono font-bold text-sky-700">{distance} km</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              step="1"
              value={distance}
              onChange={(e) => setDistance(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <p className="text-[11px] text-slate-500">
              Physical transit distance to the processing block office for in-person verification.
            </p>
          </div>

          {/* Processing Delay Slider */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-800">4. Processing Delay</span>
              <span className="font-mono font-bold text-sky-700">{delayDays} days</span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              step="2"
              value={delayDays}
              onChange={(e) => setDelayDays(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <p className="text-[11px] text-slate-500">
              Days elapsed between application filing and desk determination.
            </p>
          </div>

          {/* Household Size */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-800">5. Family Household Size</span>
              <span className="font-mono font-bold text-sky-700">{familySize} members</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={familySize}
              onChange={(e) => setFamilySize(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <p className="text-[11px] text-slate-500">
              Higher household dependency weight slightly mitigates poverty vulnerability.
            </p>
          </div>

          {/* Prior Rejection Toggle */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 text-xs block">6. Prior Rejection History</span>
              <p className="text-[11px] text-slate-500 mt-0.5">Toggle historical denial flag.</p>
            </div>
            <button
              onClick={() => setPrevRejection(!prevRejection)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                prevRejection
                  ? 'bg-red-100 text-red-800 border border-red-200'
                  : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}
            >
              {prevRejection ? 'Prior Denial Flagged' : 'Clean History'}
            </button>
          </div>
        </div>
      </div>

      {/* Statutory Disclaimer */}
      <ResponsibleAINote
        text="Model counterfactual simulation. This analysis calculates mathematical model sensitivity under alternate input parameters. It serves as an exploratory diagnostic and does not guarantee real-world administrative approval."
        variant="warning"
      />
    </div>
  );
};
