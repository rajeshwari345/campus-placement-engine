import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SignIn } from '@clerk/react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Cloud, ShieldCheck, KeyRound, ExternalLink, Database, AlertTriangle, RefreshCw } from 'lucide-react';

const LoginPage = () => {
  const { user, loading, isAuthenticated, isSignedIn, syncError, refreshAuth, logout, clerkConfigured } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') navigate('/admin/dashboard', { replace: true });
      else if (user.role === 'company') navigate('/company/dashboard', { replace: true });
      else navigate('/student/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  if (loading) {
    return <LoadingSpinner fullScreen message="Signing you in securely with Clerk..." />;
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
              Google Sign-In Succeeded — Backend Keys Missing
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
                Sign in to PlacementCloud
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Powered by <strong className="text-indigo-700">Clerk Auth</strong> &{' '}
                <strong className="text-emerald-700">Supabase Postgres</strong>
              </p>
            </div>

            <SignIn
              routing="path"
              path="/login"
              signUpUrl="/register"
              fallbackRedirectUrl="/student/dashboard"
              appearance={{
                elements: {
                  rootBox: 'w-full flex justify-center',
                  card: 'shadow-xl shadow-slate-200/60 border border-slate-100 rounded-3xl w-full',
                },
              }}
            />

            <div className="w-full p-4 rounded-2xl bg-white border border-slate-200/70 text-[11px] text-slate-500 space-y-1.5 shadow-sm">
              <p className="font-bold text-slate-700 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
                Role-Synced Seeded Emails (auto-linked on first Clerk sign-in):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 font-mono text-[10px]">
                <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded-lg truncate">admin@placement.com</span>
                <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-lg truncate">student@placement.com</span>
                <span className="bg-sky-50 text-sky-700 px-2 py-1 rounded-lg truncate">tcs@placement.com</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-xl bg-white rounded-3xl p-8 border border-slate-100 shadow-xl space-y-6">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-2xl bg-indigo-50 text-brand-600 flex-shrink-0">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  Setup Required
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
                  Connect Your Clerk Auth Keys
                </h1>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Your <strong>Supabase Postgres database & storage buckets are live</strong>! Add your Clerk API keys and Supabase secret key to activate login.
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <p className="font-bold text-slate-800">1. Add to <code className="bg-white px-1.5 py-0.5 rounded border">client/.env</code></p>
                <pre className="bg-slate-900 text-emerald-300 p-3 rounded-xl overflow-x-auto text-[11px]">
{`VITE_CLERK_PUBLISHABLE_KEY=pk_test_...`}
                </pre>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <p className="font-bold text-slate-800">2. Add to <code className="bg-white px-1.5 py-0.5 rounded border">server/.env</code></p>
                <pre className="bg-slate-900 text-emerald-300 p-3 rounded-xl overflow-x-auto text-[11px]">
{`SUPABASE_SECRET_KEY=sb_secret_...
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...`}
                </pre>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="https://dashboard.clerk.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                Open Clerk Dashboard <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://supabase.com/dashboard/project/ebjjkabzevcaebeweqgz/settings/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                <Database className="w-3.5 h-3.5" /> Supabase API Keys
              </a>
              <Link
                to="/jobs"
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Browse Live Drives
              </Link>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default LoginPage;
