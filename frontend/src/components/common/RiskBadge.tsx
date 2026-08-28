import React from 'react';
import { AlertTriangle, ShieldCheck, HelpCircle, Activity } from 'lucide-react';

interface RiskBadgeProps {
  risk: 'NORMAL' | 'HIGH_DISPARITY' | 'LOW_CONFIDENCE' | 'DATA_ANOMALY' | 'HIGH CONCERN' | 'MODERATE' | 'LOW' | string;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ risk }) => {
  const normalized = risk.toUpperCase();

  if (normalized === 'HIGH_DISPARITY' || normalized === 'HIGH CONCERN') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
        <AlertTriangle className="w-3 h-3 text-red-600" />
        <span>High Disparity</span>
      </span>
    );
  }

  if (normalized === 'LOW_CONFIDENCE' || normalized === 'MODERATE') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
        <Activity className="w-3 h-3 text-amber-600" />
        <span>{normalized === 'MODERATE' ? 'Moderate Risk' : 'Low Confidence'}</span>
      </span>
    );
  }

  if (normalized === 'DATA_ANOMALY') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
        <HelpCircle className="w-3 h-3 text-purple-600" />
        <span>Data Anomaly</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
      <ShieldCheck className="w-3 h-3 text-slate-500" />
      <span>Standard</span>
    </span>
  );
};
