import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SignUp } from '@clerk/react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Cloud, KeyRound, ExternalLink, Database, AlertTriangle, RefreshCw } from 'lucide-react';

const RegisterPage = () => {
  const { user, loading, isAuthenticated, isSignedIn, syncError, refreshAuth, logout, clerkConfigured } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') navigate('/admin/dashboard', { replace: true });
      else if (user.role === 'company') navigate('/company/dashboard', { replace: true });
      else navigate('/student/profile', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  if (loading) {
    return <LoadingSpinner fullScreen message="Creating your PlacementCloud profile..." />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-10">
        {isSignedIn && syncError && !user ? (
          <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-amber-200 shadow-xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Account Created — Backend Keys Missing
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">{syncError}</p>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-left text-[11px] font-mono text-slate-700">
              <p className="font-sans font-bold text-slate-800 mb-1">Add to server/.env and restart backend:</p>
              <p>SUPABASE_SECRET_KEY=sb_secret_...</p>
              <p>CLERK_SECRET_KEY=sk_test_...</p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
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
        ) : clerkConfigured ? (
          <div className="w-full max-w-md flex flex-col items-center gap-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
                <Cloud className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Create Student Account
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Verify your email with Clerk to unlock automatic eligibility checks & drive applications.
              </p>
            </div>

            <SignUp
              routing="path"
              path="/register"
              signInUrl="/login"
              fallbackRedirectUrl="/student/profile"
              appearance={{
                elements: {
                  rootBox: 'w-full flex justify-center',
                  card: 'shadow-xl shadow-slate-200/60 border border-slate-100 rounded-3xl w-full',
                },
              }}
            />
          </div>
        ) : (
          <div className="w-full max-w-lg bg-white rounded-3xl p-8 border border-slate-100 shadow-xl space-y-5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-brand-600 flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Clerk Registration Ready
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Add <code className="bg-slate-100 px-1.5 py-0.5 rounded">VITE_CLERK_PUBLISHABLE_KEY</code> in{' '}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded">client/.env</code> and restart Vite to enable live Clerk registration.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href="https://dashboard.clerk.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5"
              >
                Get Clerk Keys <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://supabase.com/dashboard/project/ebjjkabzevcaebeweqgz/settings/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5" /> Supabase Keys
              </a>
              <Link
                to="/login"
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Setup Guide
              </Link>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default RegisterPage;
