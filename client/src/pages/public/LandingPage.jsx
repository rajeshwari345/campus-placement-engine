import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import {
  CheckCircle2,
  Cpu,
  Database,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Layers,
  Sparkles,
  FileText,
  CalendarClock,
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 lg:pt-24 lg:pb-28 border-b border-slate-100 bg-gradient-to-b from-white via-indigo-50/30 to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold mb-6 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Powered by Supabase PostgreSQL, Storage & Clerk Auth</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Cloud-Based Placement Management &{' '}
              <span className="bg-gradient-to-r from-brand-600 to-emerald-600 bg-clip-text text-transparent">
                Eligibility Engine
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-xl text-slate-600 leading-relaxed">
              A centralized campus recruitment platform backed by{' '}
              <strong className="text-slate-800">Supabase Postgres</strong> with Row-Level Security, private{' '}
              <strong className="text-slate-800">Supabase Storage</strong> resumes, and enterprise-grade{' '}
              <strong className="text-slate-800">Clerk Authentication</strong>.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 transition"
              >
                <span>Create Student Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/jobs"
                className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
              >
                <span>Browse Live Drives</span>
              </Link>
            </div>

            {/* Live Feature Strip */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-600" /> Supabase Postgres 17
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" /> Clerk Session Auth
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-sky-600" /> Signed Resume URLs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-purple-600" /> Multi-Round Pipeline
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Highlight: The Automatic Eligibility Engine */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs uppercase mb-3">
                <Cpu className="w-4 h-4" /> Core Innovation
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Automatic Eligibility Filtering Engine
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed text-sm sm:text-base">
                Eliminates manual spreadsheet screening by comparing every candidate's academic metrics against company hiring thresholds directly on the API before accepting applications.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  'Multi-branch eligibility validation (CSE, ISE, ECE, ME, CIVIL, EEE)',
                  'Dynamic CGPA threshold verification (e.g. >= 7.00)',
                  '10th and 12th / Diploma percentage cut-off enforcement',
                  'Active backlog limit checks enforced at submission time',
                  'Transparent failure reasons for ineligible students',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-slate-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-2xl border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-mono text-slate-400 ml-2">checkEligibility(student, job)</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                  POSTGRES + EXPRESS
                </span>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div className="bg-slate-800/70 p-3.5 rounded-2xl">
                  <p className="text-slate-400 mb-1">// Drive: TCS Software Developer (₹6.0 LPA)</p>
                  <p className="text-emerald-400">branches: ["CSE", "ISE", "ECE"]</p>
                  <p className="text-emerald-400">minCGPA: 7.0 | min10th: 60% | maxBacklogs: 0</p>
                </div>

                <div className="bg-slate-800/70 p-3.5 rounded-2xl">
                  <p className="text-slate-400 mb-1">// Student: Demo Student (1MS21CS001)</p>
                  <p className="text-sky-300">branch: "CSE"   → PASS</p>
                  <p className="text-sky-300">cgpa:   8.40    → PASS (&gt;= 7.00)</p>
                  <p className="text-sky-300">tenth:  85%     → PASS | backlogs: 0 → PASS</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 font-semibold flex items-center justify-between">
                  <span>eligible: true</span>
                  <span className="px-2.5 py-1 bg-emerald-500 text-slate-950 font-bold rounded-lg text-[11px]">
                    Apply Allowed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cloud Architecture Pillars */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Modern Cloud Stack
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Built with managed cloud services for strong security, reliable relational integrity, and fast delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Supabase Postgres</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Relational PostgreSQL 17 with foreign keys, unique application constraints, GIN indexes, and Row-Level Security policies.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Clerk Authentication</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Drop-in secure auth with email verification, OAuth readiness, session JWTs verified on Express, and role sync to Postgres.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Supabase Storage</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Private PDF resume bucket issuing time-limited signed URLs, plus a public CDN bucket for company logo assets.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Vercel & Render</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Edge-hosted React + Vite frontend paired with a stateless Express REST API ready for containerized cloud deployment.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
