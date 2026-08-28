import React from 'react';
import { CheckCircle2, XCircle, AlertCircle, HelpCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: 'APPROVED' | 'REJECTED' | string;
  probability?: number;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, probability, size = 'md' }) => {
  const isApproved = status.toUpperCase() === 'APPROVED';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold tracking-wide rounded-full border ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${
        isApproved
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : 'bg-red-50 text-red-700 border-red-200'
      }`}
    >
      {isApproved ? (
        <CheckCircle2 className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      ) : (
        <XCircle className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      )}
      <span>{status}</span>
      {probability !== undefined && (
        <span className="opacity-75 font-normal">
          ({Math.round(probability * 100)}%)
        </span>
      )}
    </span>
  );
};
