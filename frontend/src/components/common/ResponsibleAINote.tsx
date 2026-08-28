import React from 'react';
import { ShieldAlert, Info } from 'lucide-react';

interface ResponsibleAINoteProps {
  text?: string;
  variant?: 'info' | 'warning';
}

export const ResponsibleAINote: React.FC<ResponsibleAINoteProps> = ({
  text,
  variant = 'info'
}) => {
  const defaultText =
    "SHAP explains how the algorithmic model weighted input attributes to reach this probability score. It reflects model feature contributions and administrative friction proxies, but does not by itself establish unlawful discrimination or replace formal statutory determination.";

  return (
    <div
      className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
        variant === 'warning'
          ? 'bg-amber-50/80 border-amber-200 text-amber-900'
          : 'bg-sky-50/70 border-sky-200 text-sky-950'
      }`}
    >
      <div className="shrink-0 mt-0.5">
        {variant === 'warning' ? (
          <ShieldAlert className="w-4 h-4 text-amber-600" />
        ) : (
          <Info className="w-4 h-4 text-sky-600" />
        )}
      </div>
      <div>
        <span className="font-bold uppercase tracking-wider text-[11px] block mb-0.5">
          Responsible AI & Civic Governance Notice
        </span>
        <p className="text-slate-600">{text || defaultText}</p>
      </div>
    </div>
  );
};
