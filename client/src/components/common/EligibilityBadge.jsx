import React, { useState } from 'react';
import { CheckCircle2, XCircle, Info } from 'lucide-react';

const EligibilityBadge = ({ eligible, reasons = [], size = 'md' }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const isSmall = size === 'sm';

  return (
    <div className="relative inline-flex items-center">
      {eligible ? (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 ${
            isSmall ? 'text-xs px-2.5 py-0.5' : 'text-xs px-3 py-1'
          }`}
        >
          <CheckCircle2 className={`${isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-emerald-600`} />
          ELIGIBLE
        </span>
      ) : (
        <div
          className="relative inline-flex items-center"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <span
            className={`inline-flex items-center gap-1.5 font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 cursor-pointer ${
              isSmall ? 'text-xs px-2.5 py-0.5' : 'text-xs px-3 py-1'
            }`}
          >
            <XCircle className={`${isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-rose-600`} />
            NOT ELIGIBLE
            {reasons.length > 0 && <Info className="w-3 h-3 text-rose-400 ml-0.5" />}
          </span>

          {showTooltip && reasons.length > 0 && (
            <div className="absolute left-0 bottom-full mb-2 z-50 w-64 p-3 bg-slate-900 text-white rounded-xl shadow-xl text-xs space-y-1.5 pointer-events-none animate-in fade-in">
              <p className="font-bold text-rose-400 border-b border-slate-700 pb-1 flex items-center gap-1">
                <XCircle className="w-3 h-3" /> Eligibility Criteria Not Met:
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {reasons.map((r, i) => (
                  <li key={i} className="leading-tight">{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EligibilityBadge;
