import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isSignedIn, syncError, refreshAuth, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen message="Verifying Clerk session & syncing Supabase..." />;
  }

  if (isSignedIn && syncError && !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-amber-200 shadow-lg text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">Backend Sync Incomplete</h2>
          <p className="text-xs text-slate-600 leading-relaxed">{syncError}</p>
          <p className="text-[11px] text-slate-400">
            Make sure the Express API is running and <code className="bg-slate-100 px-1 rounded">SUPABASE_SECRET_KEY</code>,{' '}
            <code className="bg-slate-100 px-1 rounded">CLERK_PUBLISHABLE_KEY</code>, and{' '}
            <code className="bg-slate-100 px-1 rounded">CLERK_SECRET_KEY</code> are set in <code className="bg-slate-100 px-1 rounded">server/.env</code>.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={refreshAuth}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Sync
            </button>
            <button
              onClick={logout}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'company') return <Navigate to="/company/dashboard" replace />;
    return <Navigate to="/student/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
