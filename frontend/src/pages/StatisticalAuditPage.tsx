import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { ChiSquareTest, TwoProportionZTest } from '../types';
import { ChiSquareCard } from '../components/statistics/ChiSquareCard';
import { ZTestCard } from '../components/statistics/ZTestCard';
import { ResponsibleAINote } from '../components/common/ResponsibleAINote';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  LineChart as ChartIcon,
  Scale,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Play
} from 'lucide-react';

export const StatisticalAuditPage: React.FC = () => {
  const [selectedAttribute, setSelectedAttribute] = useState<string>('digital_literacy');
  const [chiTest, setChiTest] = useState<ChiSquareTest | null>(null);
  const [isLoadingChi, setIsLoadingChi] = useState(true);

  // Two proportion z-test custom calculator state
  const [countA, setCountA] = useState<number>(312);
  const [totalA, setTotalA] = useState<number>(438);
  const [nameA, setNameA] = useState<string>('Kovilpatti North (Target Cluster)');

  const [countB, setCountB] = useState<number>(8589);
  const [totalB, setTotalB] = useState<number>(24680);
  const [nameB, setNameB] = useState<string>('Thoothukudi District (Baseline)');

  const [zTestResult, setZTestResult] = useState<TwoProportionZTest | null>(null);

  // Load Chi Square Test
  useEffect(() => {
    const fetchChiTest = async () => {
      try {
        setIsLoadingChi(true);
        const res = await api.getChiSquareTest(selectedAttribute);
        setChiTest(res);
      } catch (err) {
        console.error('Error fetching chi square test:', err);
      } finally {
        setIsLoadingChi(false);
      }
    };
    fetchChiTest();
  }, [selectedAttribute]);

  // Compute local Two-Proportion Z-Test
  const calculateZTest = () => {
    if (totalA === 0 || totalB === 0) return;
    const p1 = countA / totalA;
    const p2 = countB / totalB;
    const pPool = (countA + countB) / (totalA + totalB);
    const seNull = Math.sqrt(pPool * (1 - pPool) * (1 / totalA + 1 / totalB));
    const zStat = seNull === 0 ? 0 : (p1 - p2) / seNull;

    // Normal CDF approximation for two-tailed p-value
    const pVal = 2 * (1 - (0.5 * (1 + Math.sign(Math.abs(zStat)) * Math.sqrt(1 - Math.exp(-2 * Math.pow(Math.abs(zStat), 2) / Math.PI)))));

    const seDiff = Math.sqrt((p1 * (1 - p1) / totalA) + (p2 * (1 - p2) / totalB));
    const ciLower = (p1 - p2) - 1.96 * seDiff;
    const ciUpper = (p1 - p2) + 1.96 * seDiff;

    const isSig = pVal < 0.05;
    const diffPct = (p1 - p2) * 100;

    setZTestResult({
      group_a_name: nameA,
      group_a_rejections: countA,
      group_a_total: totalA,
      group_a_rate: p1,
      group_b_name: nameB,
      group_b_rejections: countB,
      group_b_total: totalB,
      group_b_rate: p2,
      z_statistic: zStat,
      p_value: Math.max(0.0001, pVal),
      statistically_significant: isSig,
      confidence_interval_95: [ciLower, ciUpper],
      interpretation: isSig
        ? `Statistically significant difference (${diffPct > 0 ? '+' : ''}${diffPct.toFixed(1)}% vs baseline, z = ${zStat.toFixed(2)}, p < 0.05). Unlikely to arise by chance alone.`
        : `No statistically significant difference detected (${diffPct.toFixed(1)}% vs baseline, z = ${zStat.toFixed(2)}, p >= 0.05). Null hypothesis accepted.`
    });
  };

  useEffect(() => {
    calculateZTest();
  }, [countA, totalA, countB, totalB, nameA, nameB]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Statistical Significance & Hypothesis Testing
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
              Hypothesis Validation Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            SHAP reveals <em>what</em> influenced decisions; statistical testing proves <em>if the difference is unusual</em> (p &lt; 0.05).
          </p>
        </div>
      </div>

      {/* Section 1: Chi-Square Test of Independence */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              1. Pearson Chi-Square Test of Independence (Categorical Distributions)
            </h3>
            <p className="text-xs text-slate-500">
              Tests whether rejection rates are statistically independent of selected categorical attributes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Attribute:</span>
            <select
              value={selectedAttribute}
              onChange={(e) => setSelectedAttribute(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-sky-500 shadow-xs"
            >
              <option value="digital_literacy">Digital Literacy</option>
              <option value="housing_type">Housing Type (Asset Proxy)</option>
              <option value="employment_status">Employment Status</option>
              <option value="education_level">Education Level</option>
              <option value="gender">Gender</option>
              <option value="district">District Administration</option>
            </select>
          </div>
        </div>

        {isLoadingChi ? (
          <LoadingSkeleton rows={4} />
        ) : chiTest ? (
          <ChiSquareCard testResult={chiTest} />
        ) : null}
      </div>

      {/* Section 2: Two-Proportion Z-Test Interactive Engine */}
      <div className="civic-card p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            2. Two-Proportion Z-Test Calculator (Group A vs Group B)
          </h3>
          <p className="text-xs text-slate-500">
            Compare any two cohorts (e.g. Village vs District, or Cohort X vs Cohort Y) to test for statistically significant proportion differences.
          </p>
        </div>

        {/* Input Parameters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
          {/* Group A Inputs */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Group A (Target / Investigated Cluster)
            </h4>
            <div className="space-y-2 text-xs">
              <div>
                <label className="text-slate-600 block mb-1">Group Label</label>
                <input
                  type="text"
                  value={nameA}
                  onChange={(e) => setNameA(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 block mb-1">Rejections Count (x₁)</label>
                  <input
                    type="number"
                    value={countA}
                    onChange={(e) => setCountA(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Total Sample (n₁)</label>
                  <input
                    type="number"
                    value={totalA}
                    onChange={(e) => setTotalA(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Group B Inputs */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Group B (Baseline / Reference Cohort)
            </h4>
            <div className="space-y-2 text-xs">
              <div>
                <label className="text-slate-600 block mb-1">Group Label</label>
                <input
                  type="text"
                  value={nameB}
                  onChange={(e) => setNameB(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 block mb-1">Rejections Count (x₂)</label>
                  <input
                    type="number"
                    value={countB}
                    onChange={(e) => setCountB(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Total Sample (n₂)</label>
                  <input
                    type="number"
                    value={totalB}
                    onChange={(e) => setTotalB(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Calculation Output Card */}
        {zTestResult && <ZTestCard testResult={zTestResult} title="Calculated Hypothesis Test Result" />}
      </div>

      <ResponsibleAINote />
    </div>
  );
};
