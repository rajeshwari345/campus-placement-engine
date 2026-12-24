import React from 'react';
import { Link } from 'react-router-dom';
import { Cloud, Database, ShieldCheck } from 'lucide-react';

const Footer = () => (
  <footer className="mt-auto bg-white border-t border-slate-100 py-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-brand-600 text-white flex items-center justify-center">
          <Cloud className="w-3.5 h-3.5" />
        </div>
        <span className="font-semibold text-slate-700">PlacementCloud</span>
        <span className="text-slate-300">•</span>
        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
          <Database className="w-3 h-3" /> Supabase
        </span>
        <span className="text-slate-300">•</span>
        <span className="inline-flex items-center gap-1 text-indigo-700 font-medium">
          <ShieldCheck className="w-3 h-3" /> Clerk Auth
        </span>
      </div>

      <div className="flex items-center gap-6 font-medium">
        <Link to="/jobs" className="hover:text-brand-600 transition">Placement Drives</Link>
        <Link to="/companies" className="hover:text-brand-600 transition">Companies</Link>
        <Link to="/about" className="hover:text-brand-600 transition">Architecture</Link>
        <Link to="/login" className="hover:text-brand-600 transition">Sign In</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
