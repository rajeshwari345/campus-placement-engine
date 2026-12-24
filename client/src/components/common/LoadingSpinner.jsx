import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ fullScreen = false, message = 'Loading placement data...' }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-white">
        <div className="bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center text-slate-800 border border-slate-100">
          <Loader2 className="w-10 h-10 text-brand-600 animate-spin mb-3" />
          <p className="font-medium text-sm text-slate-600">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500">
      <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-2" />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

export default LoadingSpinner;
