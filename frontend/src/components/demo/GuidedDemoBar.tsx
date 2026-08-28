import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  FileCheck2
} from 'lucide-react';

interface GuidedDemoBarProps {
  onClose: () => void;
}

interface Step {
  title: string;
  badge: string;
  narrative: string;
  route: string;
  actionText: string;
}

export const GuidedDemoBar: React.FC<GuidedDemoBarProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  const steps: Step[] = [
    {
      title: 'Step 1: Dashboard Anomaly Radar',
      badge: 'Start Here',
      narrative: 'Observe executive KPI metrics across 25,000 welfare applications. Notice 12 high-risk village clusters showing statistically significant rejection spikes.',
      route: '/dashboard',
      actionText: 'View Dashboard'
    },
    {
      title: 'Step 2: Village Anomaly Radar',
      badge: 'Cluster Analysis',
      narrative: 'Compare Kovilpatti North (71.2% rejection) against its district baseline (34.8%). The difference of +36.4% triggers a high-concern anomaly flag.',
      route: '/villages',
      actionText: 'Explore Villages'
    },
    {
      title: 'Step 3: Statistical Validation (p = 0.003)',
      badge: 'Hypothesis Testing',
      narrative: 'Inspect the Two-Proportion Z-test and Chi-Square tests. The p-value of 0.003 confirms that this rejection disparity is statistically unusual and not random noise.',
      route: '/statistics',
      actionText: 'Review Statistical Proof'
    },
    {
      title: 'Step 4: Village Deep Dive & Time-Series Spikes',
      badge: 'Village Profile',
      narrative: 'Examine Kovilpatti North in detail: see the monthly rejection timeline spikes and discover that document completeness and transit distance are primary friction points.',
      route: '/villages/Kovilpatti%20North',
      actionText: 'Inspect Kovilpatti North'
    },
    {
      title: 'Step 5: Inspect Applicant WL-2026-004281',
      badge: 'Individual Case',
      narrative: 'Open the flagship rejected applicant case. See how a daily-wage applicant in Kovilpatti North was rejected with an 82% rejection confidence score.',
      route: '/applications/WL-2026-004281',
      actionText: 'View Case WL-2026-004281'
    },
    {
      title: 'Step 6: SHAP Feature Attribution Waterfall',
      badge: 'Explainable AI',
      narrative: 'SHAP breaks down the decision: Document Completeness (+0.285) and Household Income (+0.124) pushed the baseline score from 34% up to 82% rejection.',
      route: '/applications/WL-2026-004281',
      actionText: 'Analyze SHAP Breakdown'
    },
    {
      title: 'Step 7: Launch "Why Simulator"',
      badge: 'Counterfactual Engine',
      narrative: 'Load this applicant into the interactive Why Simulator. Modify controllable variables like Document Completeness from 62% to 90%.',
      route: '/why-simulator?appId=WL-2026-004281',
      actionText: 'Launch Why Simulator'
    },
    {
      title: 'Step 8: Fairness & Disparate Impact Audit',
      badge: 'Equity Governance',
      narrative: 'Verify algorithmic equity across demographic and socio-economic slices using the 80% four-fifths disparate impact standard.',
      route: '/fairness',
      actionText: 'Check Fairness Audits'
    },
    {
      title: 'Step 9: Generate Statutory RTI Evidence',
      badge: 'Civic Accountability',
      narrative: 'Transform statistical disparity findings into a formal 7-point Right to Information (RTI) statutory inquiry under Section 6(1) of the RTI Act.',
      route: '/rti-generator?village=Kovilpatti%20North',
      actionText: 'Generate RTI Evidence'
    },
    {
      title: 'Step 10: Multi-Model Performance & Ethics',
      badge: 'Model Benchmark',
      narrative: 'Review 4-model benchmarking (Random Forest vs GBM vs Decision Tree vs Logistic Regression) with ROC curves and Responsible AI governance principles.',
      route: '/model-performance',
      actionText: 'View Diagnostics & Complete'
    }
  ];

  const step = steps[currentStep];

  const goToStep = (idx: number) => {
    setCurrentStep(idx);
    navigate(steps[idx].route);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      goToStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  };

  return (
    <div className="bg-slate-900 border-b border-sky-500/30 text-white px-4 py-3 sticky top-16 z-20 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Step Indicator & Info */}
        <div className="flex items-start md:items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0 text-sky-300">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                Guided Hackathon Jury Tour ({currentStep + 1} of {steps.length})
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-amber-400/30 font-semibold">
                {step.badge}
              </span>
            </div>
            <p className="text-xs text-slate-200 font-medium mt-0.5 line-clamp-2 md:line-clamp-1">
              <strong className="text-white">{step.title}:</strong> {step.narrative}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition-colors"
            title="Previous Step"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => navigate(step.route)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-all shadow-sm"
          >
            <span>{step.actionText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleNext}
            disabled={currentStep === steps.length - 1}
            className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition-colors"
            title="Next Step"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors ml-1"
            title="Exit Tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
