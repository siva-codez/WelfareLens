import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserCheck, BookOpen, Key, Database, Cpu } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, role, switchRoleDemo } = useAuth();

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          System Settings & Responsible AI Configuration
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Auditor authentication, role permissions, and algorithmic governance parameters.
        </p>
      </div>

      {/* Profile & Role Management */}
      <div className="civic-card p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-sky-600" />
          <span>Active Identity & Role Permissions</span>
        </h3>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Authenticated Name:</span>
            <strong className="text-slate-900">{user?.full_name || 'Chief Welfare Auditor'}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Email Address:</span>
            <strong className="text-slate-900">{user?.email || 'admin@welfarelens.demo'}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Active Role:</span>
            <span className="px-2 py-0.5 rounded font-mono font-bold bg-sky-100 text-sky-800 border border-sky-300">
              {role}
            </span>
          </div>
        </div>

        <div className="pt-2">
          <span className="text-xs font-semibold text-slate-700 block mb-2">Switch Active Persona:</span>
          <div className="flex gap-2">
            {(['ADMIN', 'ANALYST', 'CITIZEN'] as const).map((r) => (
              <button
                key={r}
                onClick={() => switchRoleDemo(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  role === r
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Responsible AI Framework */}
      <div className="civic-card p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Responsible AI & Statutory Principles</span>
        </h3>

        <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="text-slate-900 block mb-0.5">1. Explainability Before Action</strong>
            <span>Every machine learning prediction must be decomposable via local SHAP attributions before administrative reliance.</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="text-slate-900 block mb-0.5">2. Disparity vs. Discrimination Distinction</strong>
            <span>Statistical tests (Chi-Square & Z-tests) establish empirical unusualness, not legal culpability. All outputs require human administrative verification.</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="text-slate-900 block mb-0.5">3. Model Uncertainty Safeguards</strong>
            <span>Predictions with scores between 45% and 55% are explicitly flagged as LOW CONFIDENCE to prevent automated denial without human reconsideration.</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <strong className="text-slate-900 block mb-0.5">4. Right to Information (RTI) Transparency</strong>
            <span>Citizen findings are directly convertible to statutory Section 6(1) RTI petitions to enforce democratic accountability.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
