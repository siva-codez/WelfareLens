import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Search,
  Scale,
  MapPin,
  SlidersHorizontal,
  FileCheck2,
  Cpu,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Compass
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col selection:bg-sky-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sky-500 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-sky-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-white tracking-tight">WelfareLens</span>
              <span className="ml-2 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                Civic Decision Intelligence
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 transition-colors"
            >
              Sign In / Demo Accounts
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-all shadow-sm shadow-sky-500/20"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 border-b border-slate-800">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-sky-500/10 blur-[120px] pointer-events-none"></div>

        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-sky-400 text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Decision Intelligence + Explainability + RTI Evidence</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-4">
            The Rejection <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
              Nobody Can Explain.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            Welfare schemes process millions of applications. When a citizen is rejected, traditional systems offer no answers.
            <strong> WelfareLens</strong> investigates <span className="text-sky-300">why</span> decisions happen, detects statistical disparities across villages, and generates evidence-based RTI requests.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/applications/WL-2026-004281"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4 text-sky-400" />
              <span>Analyze Flagship Case WL-2026-004281</span>
            </Link>
          </div>

          {/* Statement Banner */}
          <div className="mt-12 p-4 rounded-xl bg-slate-950/80 border border-slate-800 max-w-xl mx-auto">
            <p className="text-xs font-mono uppercase tracking-wider text-sky-400 font-bold mb-1">
              Platform Mandate
            </p>
            <p className="text-sm font-semibold text-slate-200 italic">
              "We don't just predict rejection. We investigate why it happens."
            </p>
          </div>
        </div>

        {/* Conceptual Architecture Visual */}
        <div className="max-w-5xl mx-auto px-4 mt-16">
          <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800 shadow-2xl">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 text-center">
              WelfareLens Multi-Layer Civic Decision Auditing Pipeline
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center mx-auto mb-2 font-bold text-xs">
                  1
                </div>
                <div className="font-bold text-xs text-white">Application</div>
                <p className="text-[11px] text-slate-400 mt-1">25k Records Intake</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-2 font-bold text-xs">
                  2
                </div>
                <div className="font-bold text-xs text-white">ML Decision</div>
                <p className="text-[11px] text-slate-400 mt-1">Random Forest / GBM</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center mx-auto mb-2 font-bold text-xs">
                  3
                </div>
                <div className="font-bold text-xs text-white">SHAP Attribution</div>
                <p className="text-[11px] text-slate-400 mt-1">Waterfall Explanations</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-2 font-bold text-xs">
                  4
                </div>
                <div className="font-bold text-xs text-white">Statistical Audit</div>
                <p className="text-[11px] text-slate-400 mt-1">χ² & Z-Test Validation</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 col-span-2 md:col-span-1">
                <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-2 font-bold text-xs">
                  5
                </div>
                <div className="font-bold text-xs text-white">RTI Evidence</div>
                <p className="text-[11px] text-slate-400 mt-1">Statutory PDF Inquiry</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillar Cards */}
      <section className="py-16 max-w-6xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            How WelfareLens Powers Accountability
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            Five specialized analytical modules built for public accountability officers, researchers, and citizens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center mb-4">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">See Why (SHAP)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Explains individual rejections using local SHAP TreeExplainer attributions. Shows exactly how documentation completeness, income, and distance influenced the score.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Find Patterns</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Detects geographic anomaly clusters where rural villages face disproportionately elevated rejection rates against district averages.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <Scale className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Test the Difference</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Validates whether observed disparities are statistically significant using Two-Proportion Z-Tests and Pearson Chi-Square tests (p &lt; 0.05).
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Simulate Change</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Interactive counterfactual "Why Simulator" allows citizens and caseworkers to test what feature modifications would flip a rejection to an approval.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center mb-4">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Generate RTI Evidence</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Translates mathematical findings into a formal 7-point statutory Right to Information inquiry with one-click ReportLab PDF export.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Responsible AI Guardrails</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Distinguishes mathematical correlation from discrimination, highlights model uncertainty near decision boundaries, and safeguards citizen privacy.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-950 py-8 px-4 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span className="font-bold text-slate-300">WelfareLens Decision Intelligence</span>
          </div>
          <div>
            Built with React, FastAPI, scikit-learn, SHAP, and ReportLab. 100% local execution.
          </div>
          <div className="text-[11px] text-slate-600">
            Open-source Civic Technology Initiative
          </div>
        </div>
      </footer>
    </div>
  );
};
